import { Router } from "express";
import { CampaignStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../../config/prisma";
import { requireAdmin } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import { AppError } from "../../utils/app-error";
import { generateReviewToken, hashToken } from "../../utils/token";

export const campaignsRouter = Router();
campaignsRouter.use(requireAdmin);

const createCampaignSchema = z.object({
  body: z.object({
    clientId: z.string().min(1),
    name: z.string().trim().min(2).max(150),
    month: z.number().int().min(1).max(12),
    year: z.number().int().min(2024).max(2100),
    dateRangeLabel: z.string().trim().min(2).max(100),
    reviewDueDate: z.string().trim().min(2).max(80),
    managerName: z.string().trim().min(2).max(120).optional(),
    status: z.nativeEnum(CampaignStatus).optional().default(CampaignStatus.ACTIVE),
    bannerUrl: z.string().trim().optional(),
  }),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough(),
});

const createReviewLinkSchema = z.object({
  body: z.object({
    expiresAt: z.string().datetime().optional(),
    revokePrevious: z.boolean().optional().default(true),
  }),
  query: z.object({}).passthrough(),
  params: z.object({ campaignId: z.string().min(1) }),
});

campaignsRouter.get("/", async (req, res, next) => {
  try {
    const clientId =
      typeof req.query.clientId === "string" ? req.query.clientId : undefined;

    const campaigns = await prisma.campaign.findMany({
      where: clientId ? { clientId } : undefined,
      include: {
        client: { select: { id: true, name: true, handle: true } },
        contentItems: {
          select: { id: true, currentStatus: true, channel: true },
        },
        reviewLinks: {
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            isRevoked: true,
            expiresAt: true,
            createdAt: true,
            revokedAt: true,
          },
        },
      },
      orderBy: [{ year: "desc" }, { month: "desc" }],
    });

    res.json({ success: true, data: { campaigns } });
  } catch (err) {
    next(err);
  }
});

campaignsRouter.post(
  "/",
  validate(createCampaignSchema),
  async (req, res, next) => {
    try {
      const client = await prisma.client.findUnique({
        where: { id: req.body.clientId },
      });
      if (!client) {
        throw new AppError("Client not found", 404, "CLIENT_NOT_FOUND");
      }

      const campaign = await prisma.campaign.create({
        data: {
          ...req.body,
          managerName: req.body.managerName || req.admin!.name,
        },
      });

      res.status(201).json({ success: true, data: { campaign } });
    } catch (err) {
      next(err);
    }
  }
);

campaignsRouter.get("/:campaignId", async (req, res, next) => {
  try {
    const campaign = await prisma.campaign.findUnique({
      where: { id: req.params.campaignId },
      include: {
        client: true,
        reviewLinks: {
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            isRevoked: true,
            expiresAt: true,
            createdAt: true,
            revokedAt: true,
          },
        },
        contentItems: {
          orderBy: { plannedPublicationAt: "asc" },
          include: {
            versions: {
              orderBy: { versionNumber: "desc" },
              include: {
                assets: { orderBy: { slideOrder: "asc" } },
                decision: true,
                comments: { orderBy: { createdAt: "asc" } },
              },
            },
          },
        },
      },
    });

    if (!campaign) {
      throw new AppError("Campaign not found", 404, "CAMPAIGN_NOT_FOUND");
    }

    res.json({ success: true, data: { campaign } });
  } catch (err) {
    next(err);
  }
});

campaignsRouter.post(
  "/:campaignId/review-links",
  validate(createReviewLinkSchema),
  async (req, res, next) => {
    try {
      const campaignId = String(req.params.campaignId);
      const { expiresAt, revokePrevious } = req.body;

      const campaign = await prisma.campaign.findUnique({
        where: { id: campaignId },
      });
      if (!campaign) {
        throw new AppError("Campaign not found", 404, "CAMPAIGN_NOT_FOUND");
      }

      const rawToken = generateReviewToken();
      const tokenHash = hashToken(rawToken);

      const link = await prisma.$transaction(async (tx) => {
        if (revokePrevious) {
          await tx.campaignReviewLink.updateMany({
            where: { campaignId, isRevoked: false },
            data: { isRevoked: true, revokedAt: new Date() },
          });
        }

        return tx.campaignReviewLink.create({
          data: {
            campaignId,
            tokenHash,
            expiresAt: expiresAt ? new Date(expiresAt) : null,
          },
          select: {
            id: true,
            campaignId: true,
            isRevoked: true,
            expiresAt: true,
            createdAt: true,
          },
        });
      });

      res.status(201).json({
        success: true,
        data: {
          reviewLink: link,
          // Returned once so the admin can copy/share the private URL
          rawToken,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

campaignsRouter.post(
  "/:campaignId/review-links/:linkId/revoke",
  async (req, res, next) => {
    try {
      const { campaignId, linkId } = req.params;

      const existing = await prisma.campaignReviewLink.findFirst({
        where: { id: linkId, campaignId },
      });
      if (!existing) {
        throw new AppError("Review link not found", 404, "LINK_NOT_FOUND");
      }

      const updated = await prisma.campaignReviewLink.update({
        where: { id: linkId },
        data: { isRevoked: true, revokedAt: new Date() },
        select: {
          id: true,
          campaignId: true,
          isRevoked: true,
          revokedAt: true,
        },
      });

      res.json({ success: true, data: { reviewLink: updated } });
    } catch (err) {
      next(err);
    }
  }
);
