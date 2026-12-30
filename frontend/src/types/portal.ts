export type ContentStatus =
  | "Draft"
  | "Awaiting review"
  | "Changes requested"
  | "Approved";

export type SocialChannel = "Instagram" | "Facebook" | "LinkedIn";

export type ContentType = "Single Image" | "Carousel" | "Article Post" | "Video";

export interface TeamUser {
  id: string;
  name: string;
  initials: string;
  email: string;
  role: string;
}

export interface Client {
  id: string;
  name: string;
  industry: string;
  contactName: string;
  contactEmail: string;
  handle: string;
  createdAt: string;
}

export interface CampaignReviewLink {
  id: string;
  campaignId: string;
  token: string;
  isRevoked: boolean;
  expiresAt?: string;
  createdAt: string;
  revokedAt?: string;
}

export interface Campaign {
  id: string;
  clientId: string;
  name: string;
  month: number; // 1-12
  year: number;
  dateRangeLabel: string;
  reviewDueDate: string;
  managerName: string;
  status: "Active" | "Completed" | "Draft";
  bannerUrl: string;
}

export interface ContentAsset {
  id: string;
  storageKey?: string;
  fileName: string;
  mimeType: string;
  fileSizeLabel: string;
  url: string;
  slideOrder?: number; // 1-based for carousels
  slideLabel?: string;
}

export interface ReviewComment {
  id: string;
  contentVersionId: string;
  reviewerName: string;
  authorType: "client" | "team";
  commentText: string;
  slideOrder?: number;
  createdAt: string;
}

export interface ApprovalDecision {
  id: string;
  contentVersionId: string;
  reviewerName: string;
  decision: "approved" | "changes_requested";
  comment?: string;
  createdAt: string;
}

export interface ContentVersion {
  id: string;
  contentItemId: string;
  versionNumber: number;
  captionText: string;
  hashtags: string;
  createdByTeamUser: string;
  submittedForReviewAt?: string;
  createdAt: string;
  assets: ContentAsset[];
  comments: ReviewComment[];
  decision?: ApprovalDecision;
}

export interface ContentItem {
  id: string;
  campaignId: string;
  title: string;
  channel: SocialChannel;
  contentType: ContentType;
  plannedPublicationAt: string; // ISO string
  plannedDateLabel: string;
  plannedTimeLabel: string;
  currentVersionNumber: number;
  currentStatus: ContentStatus;
  versions: ContentVersion[];
}
