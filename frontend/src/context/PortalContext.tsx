"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  Campaign,
  CampaignReviewLink,
  Client,
  ContentAsset,
  ContentItem,
  ContentStatus,
  ContentType,
  ContentVersion,
  SocialChannel,
  TeamUser,
} from "@/types/portal";
import {
  INITIAL_CAMPAIGNS,
  INITIAL_CLIENTS,
  INITIAL_CONTENT_ITEMS,
  INITIAL_REVIEW_LINKS,
  INITIAL_TEAM_USER,
} from "@/lib/mock-data";
import { ARTWORK } from "@/lib/artwork";

interface PortalState {
  isAdminSignedIn: boolean;
  teamUser: TeamUser;
  clients: Client[];
  campaigns: Campaign[];
  reviewLinks: CampaignReviewLink[];
  contentItems: ContentItem[];
  reviewerNamesByToken: Record<string, string>;
}

interface NewContentInput {
  campaignId: string;
  title: string;
  channel: SocialChannel;
  contentType: ContentType;
  plannedPublicationAt: string;
  plannedDateLabel: string;
  plannedTimeLabel: string;
  captionText: string;
  hashtags: string;
  assets: ContentAsset[];
  status: "Draft" | "Awaiting review";
}

interface PortalContextValue extends PortalState {
  signInAdmin: (email: string) => void;
  signOutAdmin: () => void;
  addClient: (input: Omit<Client, "id" | "createdAt">) => Client;
  addCampaign: (
    input: Omit<Campaign, "id" | "bannerUrl" | "managerName" | "status">
  ) => Campaign;
  createOrGetReviewLink: (campaignId: string) => CampaignReviewLink;
  revokeReviewLink: (linkId: string) => void;
  regenerateReviewLink: (campaignId: string) => CampaignReviewLink;
  createContentItem: (input: NewContentInput) => ContentItem;
  createNewVersion: (
    itemId: string,
    payload: {
      captionText: string;
      hashtags: string;
      assets: ContentAsset[];
      sendForReview: boolean;
    }
  ) => void;
  submitDraftForReview: (itemId: string) => void;
  setReviewerName: (token: string, name: string) => void;
  addComment: (
    itemId: string,
    versionNumber: number,
    authorName: string,
    authorType: "client" | "team",
    commentText: string,
    slideOrder?: number
  ) => void;
  submitClientDecision: (
    token: string,
    itemId: string,
    versionNumber: number,
    reviewerName: string,
    decision: "approved" | "changes_requested",
    comment?: string
  ) => { ok: boolean; error?: string };
  resetDemoData: () => void;
}

const STORAGE_KEY = "codezela_portal_state_v1";

const DEFAULT_STATE: PortalState = {
  isAdminSignedIn: true,
  teamUser: INITIAL_TEAM_USER,
  clients: INITIAL_CLIENTS,
  campaigns: INITIAL_CAMPAIGNS,
  reviewLinks: INITIAL_REVIEW_LINKS,
  contentItems: INITIAL_CONTENT_ITEMS,
  reviewerNamesByToken: {
    "baurs-jan-2027": "Sonali Manjula",
  },
};

const PortalContext = createContext<PortalContextValue | undefined>(undefined);

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PortalState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PortalState;
        setState(parsed);
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state, hydrated]);

  const signInAdmin = (email: string) => {
    setState((prev) => ({
      ...prev,
      isAdminSignedIn: true,
      teamUser: { ...prev.teamUser, email: email || prev.teamUser.email },
    }));
  };

  const signOutAdmin = () => {
    setState((prev) => ({ ...prev, isAdminSignedIn: false }));
  };

  const addClient = (input: Omit<Client, "id" | "createdAt">): Client => {
    const newClient: Client = {
      ...input,
      id: `client-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, clients: [...prev.clients, newClient] }));
    return newClient;
  };

  const addCampaign = (
    input: Omit<Campaign, "id" | "bannerUrl" | "managerName" | "status">
  ): Campaign => {
    const newCampaign: Campaign = {
      ...input,
      id: `camp-${Date.now()}`,
      bannerUrl: ARTWORK.campaignBanner,
      managerName: state.teamUser.name,
      status: "Active",
    };
    setState((prev) => ({
      ...prev,
      campaigns: [newCampaign, ...prev.campaigns],
    }));
    return newCampaign;
  };

  const createOrGetReviewLink = (campaignId: string): CampaignReviewLink => {
    const existing = state.reviewLinks.find(
      (l) => l.campaignId === campaignId && !l.isRevoked
    );
    if (existing) return existing;

    const newLink: CampaignReviewLink = {
      id: `link-${Date.now()}`,
      campaignId,
      token: `rev-${Math.random().toString(36).slice(2, 10)}`,
      isRevoked: false,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      reviewLinks: [...prev.reviewLinks, newLink],
    }));
    return newLink;
  };

  const revokeReviewLink = (linkId: string) => {
    setState((prev) => ({
      ...prev,
      reviewLinks: prev.reviewLinks.map((l) =>
        l.id === linkId
          ? { ...l, isRevoked: true, revokedAt: new Date().toISOString() }
          : l
      ),
    }));
  };

  const regenerateReviewLink = (campaignId: string): CampaignReviewLink => {
    const newLink: CampaignReviewLink = {
      id: `link-${Date.now()}`,
      campaignId,
      token: `rev-${Math.random().toString(36).slice(2, 10)}`,
      isRevoked: false,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      reviewLinks: [
        ...prev.reviewLinks.map((l) =>
          l.campaignId === campaignId && !l.isRevoked
            ? { ...l, isRevoked: true, revokedAt: new Date().toISOString() }
            : l
        ),
        newLink,
      ],
    }));
    return newLink;
  };

  const createContentItem = (input: NewContentInput): ContentItem => {
    const itemId = `item-${Date.now()}`;
    const versionId = `ver-${Date.now()}`;
    const now = new Date().toISOString();
    const version: ContentVersion = {
      id: versionId,
      contentItemId: itemId,
      versionNumber: 1,
      captionText: input.captionText,
      hashtags: input.hashtags,
      createdByTeamUser: state.teamUser.name,
      submittedForReviewAt:
        input.status === "Awaiting review" ? now : undefined,
      createdAt: now,
      assets:
        input.assets.length > 0
          ? input.assets
          : [
              {
                id: `asset-${Date.now()}`,
                fileName: "post-artwork-v1.png",
                mimeType: "image/png",
                fileSizeLabel: "1.8 MB",
                url: ARTWORK.georgia,
              },
            ],
      comments: [],
    };
    const newItem: ContentItem = {
      id: itemId,
      campaignId: input.campaignId,
      title: input.title,
      channel: input.channel,
      contentType: input.contentType,
      plannedPublicationAt: input.plannedPublicationAt,
      plannedDateLabel: input.plannedDateLabel,
      plannedTimeLabel: input.plannedTimeLabel,
      currentVersionNumber: 1,
      currentStatus: input.status,
      versions: [version],
    };
    setState((prev) => ({
      ...prev,
      contentItems: [newItem, ...prev.contentItems],
    }));
    return newItem;
  };

  const createNewVersion = (
    itemId: string,
    payload: {
      captionText: string;
      hashtags: string;
      assets: ContentAsset[];
      sendForReview: boolean;
    }
  ) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      contentItems: prev.contentItems.map((item) => {
        if (item.id !== itemId) return item;
        const nextNum = item.currentVersionNumber + 1;
        const nextStatus: ContentStatus = payload.sendForReview
          ? "Awaiting review"
          : "Draft";
        const newVersion: ContentVersion = {
          id: `ver-${itemId}-${nextNum}-${Date.now()}`,
          contentItemId: itemId,
          versionNumber: nextNum,
          captionText: payload.captionText,
          hashtags: payload.hashtags,
          createdByTeamUser: prev.teamUser.name,
          submittedForReviewAt: payload.sendForReview ? now : undefined,
          createdAt: now,
          assets: payload.assets,
          comments: [],
        };
        return {
          ...item,
          currentVersionNumber: nextNum,
          currentStatus: nextStatus,
          versions: [...item.versions, newVersion],
        };
      }),
    }));
  };

  const submitDraftForReview = (itemId: string) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      contentItems: prev.contentItems.map((item) => {
        if (item.id !== itemId) return item;
        return {
          ...item,
          currentStatus: "Awaiting review",
          versions: item.versions.map((v) =>
            v.versionNumber === item.currentVersionNumber
              ? { ...v, submittedForReviewAt: now }
              : v
          ),
        };
      }),
    }));
  };

  const setReviewerName = (token: string, name: string) => {
    setState((prev) => ({
      ...prev,
      reviewerNamesByToken: {
        ...prev.reviewerNamesByToken,
        [token]: name.trim(),
      },
    }));
  };

  const addComment = (
    itemId: string,
    versionNumber: number,
    authorName: string,
    authorType: "client" | "team",
    commentText: string,
    slideOrder?: number
  ) => {
    const trimmed = commentText.trim();
    if (!trimmed) return;
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      contentItems: prev.contentItems.map((item) => {
        if (item.id !== itemId) return item;
        return {
          ...item,
          versions: item.versions.map((v) => {
            if (v.versionNumber !== versionNumber) return v;
            return {
              ...v,
              comments: [
                ...v.comments,
                {
                  id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  contentVersionId: v.id,
                  reviewerName: authorName,
                  authorType,
                  commentText: trimmed,
                  slideOrder,
                  createdAt: now,
                },
              ],
            };
          }),
        };
      }),
    }));
  };

  const submitClientDecision = (
    token: string,
    itemId: string,
    versionNumber: number,
    reviewerName: string,
    decision: "approved" | "changes_requested",
    comment?: string
  ): { ok: boolean; error?: string } => {
    const link = state.reviewLinks.find((l) => l.token === token);
    if (!link || link.isRevoked) {
      return { ok: false, error: "This review link is invalid or revoked." };
    }
    const item = state.contentItems.find((i) => i.id === itemId);
    if (!item || item.campaignId !== link.campaignId) {
      return { ok: false, error: "Content item not found for this link." };
    }
    if (item.currentVersionNumber !== versionNumber) {
      return {
        ok: false,
        error:
          "A newer version has been uploaded. Please refresh before submitting a decision.",
      };
    }
    if (item.currentStatus !== "Awaiting review") {
      return {
        ok: false,
        error: "This version is not currently awaiting review.",
      };
    }
    if (decision === "changes_requested" && (!comment || !comment.trim())) {
      return {
        ok: false,
        error: "Please enter a comment explaining the requested changes.",
      };
    }

    const now = new Date().toISOString();
    const nextStatus: ContentStatus =
      decision === "approved" ? "Approved" : "Changes requested";

    setState((prev) => ({
      ...prev,
      contentItems: prev.contentItems.map((ci) => {
        if (ci.id !== itemId) return ci;
        return {
          ...ci,
          currentStatus: nextStatus,
          versions: ci.versions.map((v) => {
            if (v.versionNumber !== versionNumber) return v;
            const nextComments =
              comment && comment.trim()
                ? [
                    ...v.comments,
                    {
                      id: `c-dec-${Date.now()}`,
                      contentVersionId: v.id,
                      reviewerName,
                      authorType: "client" as const,
                      commentText: comment.trim(),
                      createdAt: now,
                    },
                  ]
                : v.comments;
            return {
              ...v,
              comments: nextComments,
              decision: {
                id: `dec-${Date.now()}`,
                contentVersionId: v.id,
                reviewerName,
                decision,
                comment: comment?.trim(),
                createdAt: now,
              },
            };
          }),
        };
      }),
    }));

    return { ok: true };
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
  };

  return (
    <PortalContext.Provider
      value={{
        ...state,
        signInAdmin,
        signOutAdmin,
        addClient,
        addCampaign,
        createOrGetReviewLink,
        revokeReviewLink,
        regenerateReviewLink,
        createContentItem,
        createNewVersion,
        submitDraftForReview,
        setReviewerName,
        addComment,
        submitClientDecision,
        resetDemoData,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) {
    throw new Error("usePortal must be used within a PortalProvider");
  }
  return ctx;
}
