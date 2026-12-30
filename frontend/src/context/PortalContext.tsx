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
import { apiRequest, ApiError } from "@/lib/api";
import {
  mapApiCampaign,
  mapApiContentItem,
  toApiChannel,
  toApiContentType,
} from "@/lib/mappers";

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
  authChecked: boolean;
  signInAdmin: (email: string, password?: string) => Promise<void>;
  signOutAdmin: () => Promise<void>;
  loadReviewWorkspace: (token: string) => Promise<void>;
  addClient: (input: Omit<Client, "id" | "createdAt">) => Client;
  addCampaign: (
    input: Omit<Campaign, "id" | "bannerUrl" | "managerName" | "status">
  ) => Campaign;
  createOrGetReviewLink: (campaignId: string) => CampaignReviewLink;
  revokeReviewLink: (linkId: string) => void;
  regenerateReviewLink: (campaignId: string) => CampaignReviewLink;
  createContentItem: (input: NewContentInput) => Promise<ContentItem>;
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
    slideOrder?: number,
    reviewToken?: string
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
  isAdminSignedIn: false,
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
  const [authChecked, setAuthChecked] = useState(false);

  const syncAdminFromBackend = async () => {
    try {
      const me = await apiRequest<{ user: TeamUser }>("/api/admin/auth/me");
      const [clientsRes, campaignsRes, contentRes] = await Promise.all([
        apiRequest<{ clients: Client[] }>("/api/admin/clients"),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        apiRequest<{ campaigns: any[] }>("/api/admin/campaigns"),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        apiRequest<{ items: any[] }>("/api/admin/content"),
      ]);

      const mappedCampaigns = campaignsRes.campaigns.map(mapApiCampaign);
      const mappedItems = contentRes.items.map(mapApiContentItem);

      setState((prev) => ({
        ...prev,
        isAdminSignedIn: true,
        teamUser: me.user,
        clients: clientsRes.clients,
        campaigns: mappedCampaigns,
        contentItems: mappedItems,
      }));
    } catch {
      setState((prev) => ({ ...prev, isAdminSignedIn: false }));
    } finally {
      setAuthChecked(true);
    }
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PortalState;
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setState(parsed);
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
    void syncAdminFromBackend();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state, hydrated]);

  const signInAdmin = async (email: string, password?: string) => {
    if (password) {
      const res = await apiRequest<{ user: TeamUser }>("/api/admin/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password, keepSignedIn: true }),
      });
      setState((prev) => ({
        ...prev,
        isAdminSignedIn: true,
        teamUser: res.user,
      }));
      await syncAdminFromBackend();
      return;
    }

    setState((prev) => ({
      ...prev,
      isAdminSignedIn: true,
      teamUser: { ...prev.teamUser, email: email || prev.teamUser.email },
    }));
  };

  const signOutAdmin = async () => {
    try {
      await apiRequest("/api/admin/auth/logout", { method: "POST" });
    } catch {
      // ignore if offline
    }
    setState((prev) => ({ ...prev, isAdminSignedIn: false }));
  };

  const addClient = (input: Omit<Client, "id" | "createdAt">): Client => {
    const tempId = `client-${Date.now()}`;
    const newClient: Client = {
      ...input,
      id: tempId,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, clients: [...prev.clients, newClient] }));

    void apiRequest<{ client: Client }>("/api/admin/clients", {
      method: "POST",
      body: JSON.stringify(input),
    })
      .then(({ client }) => {
        setState((prev) => ({
          ...prev,
          clients: prev.clients.map((c) => (c.id === tempId ? client : c)),
        }));
      })
      .catch(() => {
        // keep optimistic local entry if offline
      });

    return newClient;
  };

  const addCampaign = (
    input: Omit<Campaign, "id" | "bannerUrl" | "managerName" | "status">
  ): Campaign => {
    const tempId = `camp-${Date.now()}`;
    const newCampaign: Campaign = {
      ...input,
      id: tempId,
      bannerUrl: ARTWORK.campaignBanner,
      managerName: state.teamUser.name,
      status: "Active",
    };
    setState((prev) => ({
      ...prev,
      campaigns: [newCampaign, ...prev.campaigns],
    }));

    void apiRequest<{ campaign: unknown }>("/api/admin/campaigns", {
      method: "POST",
      body: JSON.stringify({
        clientId: input.clientId,
        name: input.name,
        month: input.month,
        year: input.year,
        dateRangeLabel: input.dateRangeLabel,
        reviewDueDate: input.reviewDueDate,
        bannerUrl: ARTWORK.campaignBanner,
      }),
    })
      .then(({ campaign }) => {
        const mapped = mapApiCampaign(campaign);
        setState((prev) => ({
          ...prev,
          campaigns: prev.campaigns.map((c) => (c.id === tempId ? mapped : c)),
        }));
      })
      .catch(() => {
        // keep optimistic local entry if offline
      });

    return newCampaign;
  };

  const createOrGetReviewLink = (campaignId: string): CampaignReviewLink => {
    const existing = state.reviewLinks.find(
      (l) => l.campaignId === campaignId && !l.isRevoked
    );
    if (existing) return existing;

    const tempId = `link-${Date.now()}`;
    const newLink: CampaignReviewLink = {
      id: tempId,
      campaignId,
      token: `rev-${Math.random().toString(36).slice(2, 10)}`,
      isRevoked: false,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      reviewLinks: [...prev.reviewLinks, newLink],
    }));

    void apiRequest<{
      reviewLink: { id: string; campaignId: string; isRevoked: boolean; createdAt: string };
      rawToken: string;
    }>(`/api/admin/campaigns/${campaignId}/review-links`, {
      method: "POST",
      body: JSON.stringify({ revokePrevious: false }),
    })
      .then(({ reviewLink, rawToken }) => {
        setState((prev) => ({
          ...prev,
          reviewLinks: prev.reviewLinks.map((l) =>
            l.id === tempId
              ? {
                  id: reviewLink.id,
                  campaignId: reviewLink.campaignId,
                  token: rawToken,
                  isRevoked: reviewLink.isRevoked,
                  createdAt: reviewLink.createdAt,
                }
              : l
          ),
        }));
      })
      .catch(() => {
        // keep optimistic local entry if offline
      });

    return newLink;
  };

  const revokeReviewLink = (linkId: string) => {
    const targetLink = state.reviewLinks.find((l) => l.id === linkId);
    setState((prev) => ({
      ...prev,
      reviewLinks: prev.reviewLinks.map((l) =>
        l.id === linkId
          ? { ...l, isRevoked: true, revokedAt: new Date().toISOString() }
          : l
      ),
    }));

    if (targetLink) {
      void apiRequest(
        `/api/admin/campaigns/${targetLink.campaignId}/review-links/${linkId}/revoke`,
        { method: "POST" }
      ).catch(() => {
        // keep optimistic local entry if offline
      });
    }
  };

  const regenerateReviewLink = (campaignId: string): CampaignReviewLink => {
    const tempId = `link-${Date.now()}`;
    const newLink: CampaignReviewLink = {
      id: tempId,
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

    void apiRequest<{
      reviewLink: { id: string; campaignId: string; isRevoked: boolean; createdAt: string };
      rawToken: string;
    }>(`/api/admin/campaigns/${campaignId}/review-links`, {
      method: "POST",
      body: JSON.stringify({ revokePrevious: true }),
    })
      .then(({ reviewLink, rawToken }) => {
        setState((prev) => ({
          ...prev,
          reviewLinks: prev.reviewLinks.map((l) =>
            l.id === tempId
              ? {
                  id: reviewLink.id,
                  campaignId: reviewLink.campaignId,
                  token: rawToken,
                  isRevoked: reviewLink.isRevoked,
                  createdAt: reviewLink.createdAt,
                }
              : l
          ),
        }));
      })
      .catch(() => {
        // keep optimistic local entry if offline
      });

    return newLink;
  };

  const createContentItem = async (
    input: NewContentInput
  ): Promise<ContentItem> => {
    const { item } = await apiRequest<{ item: unknown }>("/api/admin/content", {
      method: "POST",
      body: JSON.stringify({
        campaignId: input.campaignId,
        title: input.title,
        channel: toApiChannel(input.channel),
        contentType: toApiContentType(input.contentType),
        plannedPublicationAt: new Date(input.plannedPublicationAt).toISOString(),
        captionText: input.captionText,
        hashtags: input.hashtags,
        submitForReview: input.status === "Awaiting review",
        assets: input.assets.map((a) => ({
          storageKey: a.storageKey || `portal/${a.fileName}`,
          fileName: a.fileName,
          mimeType: a.mimeType,
          fileSizeLabel: a.fileSizeLabel,
          url: a.url,
          slideOrder: a.slideOrder,
          slideLabel: a.slideLabel,
        })),
      }),
    });

    const mapped = mapApiContentItem(item);
    setState((prev) => ({
      ...prev,
      contentItems: [mapped, ...prev.contentItems],
    }));
    return mapped;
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

    void apiRequest(`/api/admin/content/${itemId}/versions`, {
      method: "POST",
      body: JSON.stringify({
        captionText: payload.captionText,
        hashtags: payload.hashtags,
        submitForReview: payload.sendForReview,
        assets: payload.assets.map((a) => ({
          storageKey: a.storageKey || `portal/${a.fileName}`,
          fileName: a.fileName,
          mimeType: a.mimeType,
          fileSizeLabel: a.fileSizeLabel,
          url: a.url,
          slideOrder: a.slideOrder,
          slideLabel: a.slideLabel,
        })),
      }),
    }).catch(() => {
      // keep optimistic local entry if offline
    });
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

    void apiRequest(`/api/admin/content/${itemId}/submit-for-review`, {
      method: "POST",
    }).catch(() => {
      // keep optimistic local entry if offline
    });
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
    slideOrder?: number,
    reviewToken?: string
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

    if (authorType === "team") {
      void apiRequest(`/api/admin/content/${itemId}/comments`, {
        method: "POST",
        body: JSON.stringify({
          versionNumber,
          commentText: trimmed,
          slideOrder,
        }),
      }).catch(() => {
        // keep optimistic local entry if offline
      });
    } else if (authorType === "client" && reviewToken) {
      void apiRequest(
        `/api/review/${encodeURIComponent(reviewToken)}/comments`,
        {
          method: "POST",
          body: JSON.stringify({
            itemId,
            versionNumber,
            reviewerName: authorName,
            commentText: trimmed,
            slideOrder,
          }),
        }
      ).catch(() => {
        // keep optimistic local entry if offline
      });
    }
  };

  const loadReviewWorkspace = async (token: string) => {
    try {
      const data = await apiRequest<{
        reviewLink: {
          id: string;
          campaignId: string;
          isRevoked: boolean;
          expiresAt?: string | null;
          createdAt: string;
        };
        client: Client;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        campaign: any;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        contentItems: any[];
      }>(`/api/review/${encodeURIComponent(token)}`);

      const mappedCampaign = mapApiCampaign(data.campaign);
      const mappedItems = data.contentItems.map(mapApiContentItem);

      setState((prev) => ({
        ...prev,
        clients: [
          ...prev.clients.filter((c) => c.id !== data.client.id),
          data.client,
        ],
        campaigns: [
          ...prev.campaigns.filter((c) => c.id !== mappedCampaign.id),
          mappedCampaign,
        ],
        reviewLinks: [
          ...prev.reviewLinks.filter((l) => l.token !== token),
          {
            id: data.reviewLink.id,
            campaignId: data.reviewLink.campaignId,
            token,
            isRevoked: data.reviewLink.isRevoked,
            expiresAt: data.reviewLink.expiresAt ?? undefined,
            createdAt: data.reviewLink.createdAt,
          },
        ],
        contentItems: [
          ...prev.contentItems.filter(
            (ci) => ci.campaignId !== mappedCampaign.id
          ),
          ...mappedItems,
        ],
      }));
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.code === "LINK_REVOKED" || err.code === "LINK_EXPIRED") {
          setState((prev) => ({
            ...prev,
            reviewLinks: [
              ...prev.reviewLinks.filter((l) => l.token !== token),
              {
                id: `revoked-${token}`,
                campaignId: "",
                token,
                isRevoked: true,
                createdAt: new Date().toISOString(),
              },
            ],
          }));
        } else if (err.code === "LINK_INVALID") {
          setState((prev) => ({
            ...prev,
            reviewLinks: prev.reviewLinks.filter((l) => l.token !== token),
          }));
        }
      }
    }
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

    void apiRequest<{ item: unknown }>(
      `/api/review/${encodeURIComponent(token)}/items/${itemId}/decision`,
      {
        method: "POST",
        body: JSON.stringify({
          versionNumber,
          reviewerName,
          decision,
          comment: comment?.trim(),
        }),
      }
    )
      .then(({ item: updated }) => {
        const mapped = mapApiContentItem(updated);
        setState((prev) => ({
          ...prev,
          contentItems: prev.contentItems.map((ci) =>
            ci.id === itemId ? mapped : ci
          ),
        }));
      })
      .catch(() => {
        // keep optimistic local state if offline
      });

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
        authChecked,
        signInAdmin,
        signOutAdmin,
        loadReviewWorkspace,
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
