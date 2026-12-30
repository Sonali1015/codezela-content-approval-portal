import { Router } from "express";
import { ContentStatus } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { requireAdmin } from "../../middleware/auth.middleware";

export const reportsRouter = Router();
reportsRouter.use(requireAdmin);

function escapeCsv(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

reportsRouter.get("/summary", async (_req, res, next) => {
  try {
    const [
      totalClients,
      activeCampaigns,
      draftCount,
      awaitingCount,
      changesCount,
      approvedCount,
    ] = await Promise.all([
      prisma.client.count(),
      prisma.campaign.count({ where: { status: "ACTIVE" } }),
      prisma.contentItem.count({
        where: { currentStatus: ContentStatus.DRAFT },
      }),
      prisma.contentItem.count({
        where: { currentStatus: ContentStatus.AWAITING_REVIEW },
      }),
      prisma.contentItem.count({
        where: { currentStatus: ContentStatus.CHANGES_REQUESTED },
      }),
      prisma.contentItem.count({
        where: { currentStatus: ContentStatus.APPROVED },
      }),
    ]);

    res.json({
      success: true,
      data: {
        totalClients,
        activeCampaigns,
        statusCounts: {
          draft: draftCount,
          awaitingReview: awaitingCount,
          changesRequested: changesCount,
          approved: approvedCount,
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

reportsRouter.get("/export.csv", async (req, res, next) => {
  try {
    const campaignId =
      typeof req.query.campaignId === "string"
        ? req.query.campaignId
        : undefined;
    const clientId =
      typeof req.query.clientId === "string" ? req.query.clientId : undefined;

    const items = await prisma.contentItem.findMany({
      where: {
        ...(campaignId ? { campaignId } : {}),
        ...(clientId ? { campaign: { clientId } } : {}),
      },
      include: {
        campaign: { include: { client: true } },
        versions: {
          orderBy: { versionNumber: "desc" },
          take: 1,
          include: { decision: true },
        },
      },
      orderBy: { plannedPublicationAt: "asc" },
    });

    const header = [
      "Client",
      "Campaign",
      "Content Title",
      "Channel",
      "Content Type",
      "Planned Publication (UTC)",
      "Current Version",
      "Current Status",
      "Last Reviewer",
      "Decision Date (UTC)",
      "Decision Comment",
    ].join(",");

    const rows = items.map((item) => {
      const currentVersion = item.versions[0];
      const decision = currentVersion?.decision;
      return [
        escapeCsv(item.campaign.client.name),
        escapeCsv(item.campaign.name),
        escapeCsv(item.title),
        escapeCsv(item.channel),
        escapeCsv(item.contentType),
        escapeCsv(item.plannedPublicationAt.toISOString()),
        escapeCsv(item.currentVersionNumber),
        escapeCsv(item.currentStatus),
        escapeCsv(decision?.reviewerName ?? ""),
        escapeCsv(decision?.createdAt ? decision.createdAt.toISOString() : ""),
        escapeCsv(decision?.comment ?? ""),
      ].join(",");
    });

    const csv = [header, ...rows].join("\r\n");

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="codezela-approval-report.csv"'
    );
    res.send(csv);
  } catch (err) {
    next(err);
  }
});
