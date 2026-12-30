import fs from "fs";
import path from "path";
import { Router } from "express";
import {
  AuthorType,
  ContentStatus,
  DecisionType,
} from "@prisma/client";
import { z } from "zod";
import { prisma } from "../../config/prisma";
import { validate } from "../../middleware/validate.middleware";
import { AppError } from "../../utils/app-error";
import { hashToken } from "../../utils/token";
import { PRIVATE_STORAGE_DIR } from "../uploads/uploads.routes";

export const reviewRouter = Router();

const commentSchema = z.object({
  body: z.object({
    itemId: z.string().min(1),
    versionNumber: z.number().int().positive(),
    reviewerName: z.string().trim().min(1).max(120),
    commentText: z.string().trim().min(1).max(2000),
    slideOrder: z.number().int().positive().optional(),
  }),
  query: z.object({}).passthrough(),
  params: z.object({ token: z.string().min(1) }),
});

const decisionSchema = z.object({
  body: z.object({
    versionNumber: z.number().int().positive(),
    reviewerName: z.string().trim().min(1).max(120),
    decision: z.enum(["approved", "changes_requested"]),
    comment: z.string().trim().max(2000).optional(),
  }),
  query: z.object({}).passthrough(),
  params: z.object({
    token: z.string().min(1),
    itemId: z.string().min(1),
  }),
});

async function resolveActiveReviewLink(rawToken: string) {
  const tokenHash = hashToken(rawToken);
  const link = await prisma.campaignReviewLink.findUnique({
    where: { tokenHash },
  });

  if (!link) {
    throw new AppError(
      "This review link is invalid or no longer exists.",
      404,
      "LINK_INVALID"
    );
  }

  if (link.isRevoked) {
    throw new AppError(
      "This review link has been revoked by the team.",
      403,
      "LINK_REVOKED"
    );
  }

  if (link.expiresAt && link.expiresAt <= new Date()) {
    throw new AppError(
      "This review link has expired.",
      403,
      "LINK_EXPIRED"
    );
  }

  return link;
}

reviewRouter.get("/:token", async (req, res, next) => {
  try {
    const rawToken = String(req.params.token);
    const link = await resolveActiveReviewLink(rawToken);

    const campaign = await prisma.campaign.findUnique({
      where: { id: link.campaignId },
      include: {
        client: true,
        contentItems: {
          orderBy: { plannedPublicationAt: "asc" },
          include: {
            versions: {
              orderBy: { versionNumber: "desc" },
              include: {
                createdByTeamUser: {
                  select: { id: true, name: true, initials: true },
                },
                assets: { orderBy: { slideOrder: "asc" } },
                comments: { orderBy: { createdAt: "asc" } },
                decision: true,
              },
            },
          },
        },
      },
    });

    if (!campaign) {
      throw new AppError("Campaign not found", 404, "CAMPAIGN_NOT_FOUND");
    }

    const { client, contentItems, ...campaignData } = campaign;

    const scopedItems = contentItems.map((item) => ({
      ...item,
      versions: item.versions.map((v) => ({
        ...v,
        assets: v.assets.map((a) => ({
          ...a,
          url: a.url.startsWith("/api/admin/uploads/")
            ? `/api/review/${encodeURIComponent(rawToken)}/assets/${a.id}`
            : a.url,
        })),
      })),
    }));

    res.json({
      success: true,
      data: {
        reviewLink: {
          id: link.id,
          campaignId: link.campaignId,
          isRevoked: link.isRevoked,
          expiresAt: link.expiresAt,
          createdAt: link.createdAt,
        },
        client,
        campaign: campaignData,
        contentItems: scopedItems,
      },
    });
  } catch (err) {
    next(err);
  }
});

reviewRouter.get("/:token/assets/:assetId", async (req, res, next) => {
  try {
    const rawToken = String(req.params.token);
    const assetId = String(req.params.assetId);
    const link = await resolveActiveReviewLink(rawToken);

    const asset = await prisma.contentAsset.findFirst({
      where: {
        id: assetId,
        contentVersion: {
          contentItem: {
            campaignId: link.campaignId,
          },
        },
      },
    });

    if (!asset) {
      throw new AppError("Asset not found for this review link.", 404, "FILE_NOT_FOUND");
    }

    const safeKey = path.basename(asset.storageKey);
    const filePath = path.join(PRIVATE_STORAGE_DIR, safeKey);
    if (!fs.existsSync(filePath)) {
      throw new AppError("Asset file not found.", 404, "FILE_NOT_FOUND");
    }

    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "private, max-age=3600");
    res.sendFile(filePath);
  } catch (err) {
    next(err);
  }
});

reviewRouter.post(
  "/:token/comments",
  validate(commentSchema),
  async (req, res, next) => {
    try {
      const rawToken = String(req.params.token);
      const { itemId, versionNumber, reviewerName, commentText, slideOrder } =
        req.body;

      const link = await resolveActiveReviewLink(rawToken);

      const item = await prisma.contentItem.findFirst({
        where: { id: itemId, campaignId: link.campaignId },
      });
      if (!item) {
        throw new AppError(
          "Content item not found for this review link.",
          404,
          "CONTENT_NOT_FOUND"
        );
      }

      const version = await prisma.contentVersion.findUnique({
        where: {
          contentItemId_versionNumber: {
            contentItemId: itemId,
            versionNumber,
          },
        },
      });
      if (!version) {
        throw new AppError(
          "Content version not found.",
          404,
          "VERSION_NOT_FOUND"
        );
      }

      const comment = await prisma.reviewComment.create({
        data: {
          contentVersionId: version.id,
          reviewerName,
          authorType: AuthorType.CLIENT,
          commentText,
          slideOrder,
        },
      });

      res.status(201).json({ success: true, data: { comment } });
    } catch (err) {
      next(err);
    }
  }
);

reviewRouter.post(
  "/:token/items/:itemId/decision",
  validate(decisionSchema),
  async (req, res, next) => {
    try {
      const rawToken = String(req.params.token);
      const itemId = String(req.params.itemId);
      const { versionNumber, reviewerName, decision, comment } = req.body;

      if (decision === "changes_requested" && (!comment || !comment.trim())) {
        throw new AppError(
          "Please enter a comment explaining the requested changes.",
          400,
          "COMMENT_REQUIRED"
        );
      }

      const result = await prisma.$transaction(
        async (tx) => {
        const tokenHash = hashToken(rawToken);
        const link = await tx.campaignReviewLink.findUnique({
          where: { tokenHash },
        });

        if (!link) {
          throw new AppError(
            "This review link is invalid or no longer exists.",
            404,
            "LINK_INVALID"
          );
        }
        if (link.isRevoked) {
          throw new AppError(
            "This review link has been revoked by the team.",
            403,
            "LINK_REVOKED"
          );
        }
        if (link.expiresAt && link.expiresAt <= new Date()) {
          throw new AppError(
            "This review link has expired.",
            403,
            "LINK_EXPIRED"
          );
        }

        const item = await tx.contentItem.findFirst({
          where: { id: itemId, campaignId: link.campaignId },
        });
        if (!item) {
          throw new AppError(
            "Content item not found for this review link.",
            404,
            "CONTENT_NOT_FOUND"
          );
        }

        if (item.currentVersionNumber !== versionNumber) {
          throw new AppError(
            "A newer version has been uploaded. Please refresh before submitting a decision.",
            409,
            "STALE_VERSION"
          );
        }

        if (item.currentStatus !== ContentStatus.AWAITING_REVIEW) {
          throw new AppError(
            "This version is not currently awaiting review.",
            409,
            "INVALID_STATE"
          );
        }

        const version = await tx.contentVersion.findUnique({
          where: {
            contentItemId_versionNumber: {
              contentItemId: itemId,
              versionNumber,
            },
          },
          include: { decision: true },
        });

        if (!version) {
          throw new AppError(
            "Content version not found.",
            404,
            "VERSION_NOT_FOUND"
          );
        }

        if (version.decision) {
          throw new AppError(
            "A decision has already been recorded for this version.",
            409,
            "ALREADY_DECIDED"
          );
        }

        const decisionEnum =
          decision === "approved"
            ? DecisionType.APPROVED
            : DecisionType.CHANGES_REQUESTED;
        const nextStatus =
          decision === "approved"
            ? ContentStatus.APPROVED
            : ContentStatus.CHANGES_REQUESTED;

        const savedDecision = await tx.approvalDecision.create({
          data: {
            contentVersionId: version.id,
            reviewerName,
            decision: decisionEnum,
            comment: comment?.trim() || null,
          },
        });

        if (comment && comment.trim()) {
          await tx.reviewComment.create({
            data: {
              contentVersionId: version.id,
              reviewerName,
              authorType: AuthorType.CLIENT,
              commentText: comment.trim(),
            },
          });
        }

        const updatedItem = await tx.contentItem.update({
          where: { id: itemId },
          data: { currentStatus: nextStatus },
          include: {
            versions: {
              orderBy: { versionNumber: "desc" },
              include: {
                assets: { orderBy: { slideOrder: "asc" } },
                comments: { orderBy: { createdAt: "asc" } },
                decision: true,
              },
            },
          },
        });

        return { item: updatedItem, decision: savedDecision };
        },
        { timeout: 15000, maxWait: 10000 }
      );

      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  }
);
