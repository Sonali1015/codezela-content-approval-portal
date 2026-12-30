import { Router } from "express";
import { AuthorType, ContentStatus, ContentType, SocialChannel } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../../config/prisma";
import { requireAdmin } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import { AppError } from "../../utils/app-error";

export const contentRouter = Router();
contentRouter.use(requireAdmin);

const assetInputSchema = z.object({
  storageKey: z.string().min(1),
  fileName: z.string().min(1),
  mimeType: z.string().min(1),
  fileSizeBytes: z.number().int().nonnegative().optional(),
  fileSizeLabel: z.string().min(1),
  url: z.string().min(1),
  slideOrder: z.number().int().positive().optional(),
  slideLabel: z.string().optional(),
});

const createContentSchema = z.object({
  body: z.object({
    campaignId: z.string().min(1),
    title: z.string().trim().min(2).max(160),
    channel: z.nativeEnum(SocialChannel),
    contentType: z.nativeEnum(ContentType),
    plannedPublicationAt: z.string().datetime(),
    captionText: z.string().trim().min(1),
    hashtags: z.string().trim().optional().default(""),
    submitForReview: z.boolean().optional().default(false),
    assets: z.array(assetInputSchema).optional().default([]),
  }),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough(),
});

const createVersionSchema = z.object({
  body: z.object({
    captionText: z.string().trim().min(1),
    hashtags: z.string().trim().optional().default(""),
    submitForReview: z.boolean().optional().default(false),
    assets: z.array(assetInputSchema).optional().default([]),
  }),
  query: z.object({}).passthrough(),
  params: z.object({ itemId: z.string().min(1) }),
});

const createTeamCommentSchema = z.object({
  body: z.object({
    versionNumber: z.number().int().positive(),
    commentText: z.string().trim().min(1).max(2000),
    slideOrder: z.number().int().positive().optional(),
  }),
  query: z.object({}).passthrough(),
  params: z.object({ itemId: z.string().min(1) }),
});

contentRouter.get("/", async (req, res, next) => {
  try {
    const campaignId =
      typeof req.query.campaignId === "string"
        ? req.query.campaignId
        : undefined;
    const status =
      typeof req.query.status === "string" &&
      Object.values(ContentStatus).includes(req.query.status as ContentStatus)
        ? (req.query.status as ContentStatus)
        : undefined;

    const items = await prisma.contentItem.findMany({
      where: {
        ...(campaignId ? { campaignId } : {}),
        ...(status ? { currentStatus: status } : {}),
      },
      include: {
        campaign: {
          select: {
            id: true,
            name: true,
            client: { select: { id: true, name: true } },
          },
        },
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
      orderBy: { plannedPublicationAt: "asc" },
    });

    res.json({ success: true, data: { items } });
  } catch (err) {
    next(err);
  }
});

contentRouter.post(
  "/",
  validate(createContentSchema),
  async (req, res, next) => {
    try {
      const {
        campaignId,
        title,
        channel,
        contentType,
        plannedPublicationAt,
        captionText,
        hashtags,
        submitForReview,
        assets,
      } = req.body;

      const campaign = await prisma.campaign.findUnique({
        where: { id: campaignId },
      });
      if (!campaign) {
        throw new AppError("Campaign not found", 404, "CAMPAIGN_NOT_FOUND");
      }

      const now = new Date();
      const item = await prisma.contentItem.create({
        data: {
          campaignId,
          title,
          channel,
          contentType,
          plannedPublicationAt: new Date(plannedPublicationAt),
          currentVersionNumber: 1,
          currentStatus: submitForReview
            ? ContentStatus.AWAITING_REVIEW
            : ContentStatus.DRAFT,
          versions: {
            create: {
              versionNumber: 1,
              captionText,
              hashtags,
              createdByTeamUserId: req.admin!.id,
              submittedForReviewAt: submitForReview ? now : null,
              assets: {
                create: assets,
              },
            },
          },
        },
        include: {
          versions: {
            include: { assets: true },
          },
        },
      });

      res.status(201).json({ success: true, data: { item } });
    } catch (err) {
      next(err);
    }
  }
);

contentRouter.get("/:itemId", async (req, res, next) => {
  try {
    const item = await prisma.contentItem.findUnique({
      where: { id: req.params.itemId },
      include: {
        campaign: {
          include: { client: true },
        },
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
    });

    if (!item) {
      throw new AppError("Content item not found", 404, "CONTENT_NOT_FOUND");
    }

    res.json({ success: true, data: { item } });
  } catch (err) {
    next(err);
  }
});

contentRouter.post(
  "/:itemId/versions",
  validate(createVersionSchema),
  async (req, res, next) => {
    try {
      const itemId = String(req.params.itemId);
      const { captionText, hashtags, submitForReview, assets } = req.body;

      const updatedItem = await prisma.$transaction(
        async (tx) => {
        const existing = await tx.contentItem.findUnique({
          where: { id: itemId },
        });
        if (!existing) {
          throw new AppError("Content item not found", 404, "CONTENT_NOT_FOUND");
        }

        const nextVersion = existing.currentVersionNumber + 1;
        const now = new Date();

        await tx.contentVersion.create({
          data: {
            contentItemId: itemId,
            versionNumber: nextVersion,
            captionText,
            hashtags,
            createdByTeamUserId: req.admin!.id,
            submittedForReviewAt: submitForReview ? now : null,
            assets: { create: assets },
          },
        });

        return tx.contentItem.update({
          where: { id: itemId },
          data: {
            currentVersionNumber: nextVersion,
            currentStatus: submitForReview
              ? ContentStatus.AWAITING_REVIEW
              : ContentStatus.DRAFT,
          },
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
        },
        { timeout: 15000, maxWait: 10000 }
      );

      res.status(201).json({ success: true, data: { item: updatedItem } });
    } catch (err) {
      next(err);
    }
  }
);

contentRouter.post("/:itemId/submit-for-review", async (req, res, next) => {
  try {
    const { itemId } = req.params;

    const updatedItem = await prisma.$transaction(async (tx) => {
      const item = await tx.contentItem.findUnique({
        where: { id: itemId },
      });
      if (!item) {
        throw new AppError("Content item not found", 404, "CONTENT_NOT_FOUND");
      }

      await tx.contentVersion.updateMany({
        where: {
          contentItemId: itemId,
          versionNumber: item.currentVersionNumber,
          submittedForReviewAt: null,
        },
        data: { submittedForReviewAt: new Date() },
      });

      return tx.contentItem.update({
        where: { id: itemId },
        data: { currentStatus: ContentStatus.AWAITING_REVIEW },
      });
    });

    res.json({ success: true, data: { item: updatedItem } });
  } catch (err) {
    next(err);
  }
});

contentRouter.post(
  "/:itemId/comments",
  validate(createTeamCommentSchema),
  async (req, res, next) => {
    try {
      const itemId = String(req.params.itemId);
      const { versionNumber, commentText, slideOrder } = req.body;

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
          "Content version not found",
          404,
          "VERSION_NOT_FOUND"
        );
      }

      const comment = await prisma.reviewComment.create({
        data: {
          contentVersionId: version.id,
          reviewerName: req.admin!.name,
          authorType: AuthorType.TEAM,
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
