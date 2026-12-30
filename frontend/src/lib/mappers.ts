import {
  Campaign,
  ContentItem,
  ContentStatus,
  ContentType,
  SocialChannel,
} from "@/types/portal";
import { getApiBaseUrl } from "./api";

const STATUS_FROM_API: Record<string, ContentStatus> = {
  DRAFT: "Draft",
  AWAITING_REVIEW: "Awaiting review",
  CHANGES_REQUESTED: "Changes requested",
  APPROVED: "Approved",
};

const CHANNEL_FROM_API: Record<string, SocialChannel> = {
  INSTAGRAM: "Instagram",
  FACEBOOK: "Facebook",
  LINKEDIN: "LinkedIn",
};

const CHANNEL_TO_API: Record<SocialChannel, string> = {
  Instagram: "INSTAGRAM",
  Facebook: "FACEBOOK",
  LinkedIn: "LINKEDIN",
};

const TYPE_FROM_API: Record<string, ContentType> = {
  SINGLE_IMAGE: "Single Image",
  CAROUSEL: "Carousel",
  ARTICLE_POST: "Article Post",
  VIDEO: "Video",
};

const TYPE_TO_API: Record<ContentType, string> = {
  "Single Image": "SINGLE_IMAGE",
  Carousel: "CAROUSEL",
  "Article Post": "ARTICLE_POST",
  Video: "VIDEO",
};

const CAMPAIGN_STATUS_FROM_API: Record<string, Campaign["status"]> = {
  ACTIVE: "Active",
  COMPLETED: "Completed",
  DRAFT: "Draft",
};

export function toApiChannel(channel: SocialChannel): string {
  return CHANNEL_TO_API[channel];
}

export function toApiContentType(type: ContentType): string {
  return TYPE_TO_API[type];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapApiCampaign(raw: any): Campaign {
  return {
    id: raw.id,
    clientId: raw.clientId,
    name: raw.name,
    month: raw.month,
    year: raw.year,
    dateRangeLabel: raw.dateRangeLabel,
    reviewDueDate: raw.reviewDueDate,
    managerName: raw.managerName,
    status: CAMPAIGN_STATUS_FROM_API[raw.status] ?? "Active",
    bannerUrl: raw.bannerUrl || "/artwork/baurs-banner.jpg",
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapApiContentItem(raw: any): ContentItem {
  const pubDate = new Date(raw.plannedPublicationAt);
  const plannedDateLabel = pubDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const plannedTimeLabel = pubDate.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

  return {
    id: raw.id,
    campaignId: raw.campaignId,
    title: raw.title,
    channel: CHANNEL_FROM_API[raw.channel] ?? "Instagram",
    contentType: TYPE_FROM_API[raw.contentType] ?? "Single Image",
    plannedPublicationAt: pubDate.toISOString(),
    plannedDateLabel,
    plannedTimeLabel,
    currentVersionNumber: raw.currentVersionNumber,
    currentStatus: STATUS_FROM_API[raw.currentStatus] ?? "Draft",
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    versions: (raw.versions || []).map((v: any) => ({
      id: v.id,
      contentItemId: v.contentItemId,
      versionNumber: v.versionNumber,
      captionText: v.captionText,
      hashtags: v.hashtags || "",
      createdByTeamUser:
        v.createdByTeamUser?.name || "Sonali Jayakodi",
      submittedForReviewAt: v.submittedForReviewAt || undefined,
      createdAt: v.createdAt,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      assets: (v.assets || []).map((a: any) => ({
        id: a.id,
        storageKey: a.storageKey ?? undefined,
        fileName: a.fileName,
        mimeType: a.mimeType,
        fileSizeLabel: a.fileSizeLabel,
        url:
          typeof a.url === "string" && a.url.startsWith("/api/")
            ? `${getApiBaseUrl()}${a.url}`
            : a.url,
        slideOrder: a.slideOrder ?? undefined,
        slideLabel: a.slideLabel ?? undefined,
      })),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      comments: (v.comments || []).map((c: any) => ({
        id: c.id,
        contentVersionId: c.contentVersionId,
        reviewerName: c.reviewerName,
        authorType: c.authorType === "TEAM" ? "team" : "client",
        commentText: c.commentText,
        slideOrder: c.slideOrder ?? undefined,
        createdAt: c.createdAt,
      })),
      decision: v.decision
        ? {
            id: v.decision.id,
            contentVersionId: v.decision.contentVersionId,
            reviewerName: v.decision.reviewerName,
            decision:
              v.decision.decision === "APPROVED"
                ? "approved"
                : "changes_requested",
            comment: v.decision.comment ?? undefined,
            createdAt: v.decision.createdAt,
          }
        : undefined,
    })),
  };
}
