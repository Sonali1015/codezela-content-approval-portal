"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Send } from "lucide-react";
import { ClientShell } from "@/components/shells/ClientShell";
import { RevokedLinkState } from "@/components/client/RevokedLinkState";
import { SocialPreviewCard } from "@/components/ui/SocialPreviewCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ArtworkLightbox } from "@/components/ui/ArtworkLightbox";
import { Modal } from "@/components/ui/Modal";
import { usePortal } from "@/context/PortalContext";

function ClientItemReviewInner() {
  const params = useParams<{ token: string; itemId: string }>();
  const {
    reviewLinks,
    campaigns,
    clients,
    contentItems,
    reviewerNamesByToken,
    addComment,
    submitClientDecision,
  } = usePortal();

  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [commentInput, setCommentInput] = useState("");
  const [selectedSlideForComment, setSelectedSlideForComment] = useState<
    number | "general"
  >("general");
  const [approveModalOpen, setApproveModalOpen] = useState(false);
  const [changesModalOpen, setChangesModalOpen] = useState(false);
  const [changeReason, setChangeReason] = useState("");
  const [feedbackError, setFeedbackError] = useState("");
  const [decisionSuccess, setDecisionSuccess] = useState("");

  const link = reviewLinks.find((l) => l.token === params.token);
  if (!link) return <RevokedLinkState reason="invalid" />;
  if (link.isRevoked) return <RevokedLinkState reason="revoked" />;

  const campaign = campaigns.find((c) => c.id === link.campaignId);
  const client = clients.find((cl) => cl.id === campaign?.clientId);
  const item = contentItems.find(
    (i) => i.id === params.itemId && i.campaignId === link.campaignId
  );

  if (!item) {
    return (
      <ClientShell token={params.token}>
        <p className="text-sm text-[#6B7280]">Content item not found.</p>
      </ClientShell>
    );
  }

  const currentVersion =
    item.versions.find(
      (v) => v.versionNumber === item.currentVersionNumber
    ) ?? item.versions[item.versions.length - 1];

  const reviewerName =
    reviewerNamesByToken[params.token] || "Client Reviewer";
  const isCarousel = currentVersion.assets.length > 1;
  const canDecide = item.currentStatus === "Awaiting review";

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    addComment(
      item.id,
      currentVersion.versionNumber,
      reviewerName,
      "client",
      commentInput,
      selectedSlideForComment === "general"
        ? undefined
        : selectedSlideForComment,
      params.token
    );
    setCommentInput("");
  };

  const handleApproveConfirm = () => {
    const res = submitClientDecision(
      params.token,
      item.id,
      currentVersion.versionNumber,
      reviewerName,
      "approved"
    );
    setApproveModalOpen(false);
    if (!res.ok) {
      setFeedbackError(res.error ?? "Unable to approve.");
      return;
    }
    setFeedbackError("");
    setDecisionSuccess(
      `Version ${currentVersion.versionNumber} has been approved.`
    );
  };

  const handleRequestChangesSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!changeReason.trim()) {
      setFeedbackError(
        "Please enter a clear note explaining what needs to be updated."
      );
      return;
    }
    const res = submitClientDecision(
      params.token,
      item.id,
      currentVersion.versionNumber,
      reviewerName,
      "changes_requested",
      changeReason.trim()
    );
    if (!res.ok) {
      setFeedbackError(res.error ?? "Unable to submit change request.");
      return;
    }
    setChangesModalOpen(false);
    setChangeReason("");
    setFeedbackError("");
    setDecisionSuccess(
      `Change request saved for Version ${currentVersion.versionNumber}.`
    );
  };

  return (
    <ClientShell token={params.token}>
      <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#111827]">
        Review Post
      </h1>

      {/* Subheader */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href={`/review/${params.token}/dashboard`}
            aria-label="Back to all content"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E7EB] text-[#6B7280] hover:bg-[#F7F7F9]"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <p className="text-xs text-[#6B7280]">Back to all content</p>
            <p className="text-base font-bold text-[#111827]">{item.title}</p>
          </div>
        </div>

        <StatusBadge
          status={item.currentStatus}
          versionNumber={item.currentVersionNumber}
        />
      </div>

      {decisionSuccess && (
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#F3E8FF] px-4 py-3 text-xs font-semibold text-[#7E22CE]">
          <CheckCircle2 className="h-4 w-4" />
          {decisionSuccess}
        </div>
      )}

      {/* Main Review Grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Social Preview */}
        <div className="lg:col-span-6">
          <SocialPreviewCard
            clientName={client?.name ?? "Baurs Travels"}
            handle={client?.handle ?? "baurstravels"}
            channel={item.channel}
            assets={currentVersion.assets}
            captionText={currentVersion.captionText}
            hashtags={currentVersion.hashtags}
            activeSlideIndex={activeSlideIndex}
            onChangeSlide={setActiveSlideIndex}
            onEnlarge={() => setLightboxOpen(true)}
          />
        </div>

        {/* Right: Caption + Comments */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          {/* Caption & Hashtags */}
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#111827]">
                Caption &amp; hashtags
              </h2>
              <span className="text-xs font-bold text-[#111827]">
                Version {currentVersion.versionNumber}
              </span>
            </div>

            <p className="mt-3 text-sm text-[#374151] leading-relaxed">
              {currentVersion.captionText}
            </p>
            {currentVersion.hashtags && (
              <p className="mt-3 text-xs font-medium text-[#2563EB]">
                {currentVersion.hashtags}
              </p>
            )}

            <div className="mt-4 rounded-xl bg-[#FBF2FF] px-4 py-2.5 text-center text-xs font-semibold text-[#111827]">
              Publishing {item.plannedDateLabel} . {item.plannedTimeLabel}
            </div>
          </div>

          {/* Comments & Feedback */}
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 flex-1 flex flex-col justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#111827]">
                Comments &amp; feedback
              </h2>

              <div className="mt-3 space-y-2.5 max-h-60 overflow-y-auto">
                {currentVersion.comments.length === 0 ? (
                  <div className="rounded-xl bg-[#F7F7F9] px-4 py-3 text-xs text-[#6B7280]">
                    No comments yet. Ask a question or leave a note below.
                  </div>
                ) : (
                  currentVersion.comments.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-xl bg-[#F7F7F9] px-4 py-3 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#111827]">
                          {c.reviewerName}
                        </span>
                        {c.slideOrder && (
                          <span className="rounded-full bg-[#F3E8FF] px-2 py-0.5 text-[10px] font-semibold text-[#9333EA]">
                            Slide {c.slideOrder}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[#374151]">{c.commentText}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <form onSubmit={handleSendComment} className="mt-4 space-y-2.5">
              {isCarousel && (
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-[#6B7280] font-medium">
                    Tag slide:
                  </span>
                  <select
                    value={selectedSlideForComment}
                    onChange={(e) =>
                      setSelectedSlideForComment(
                        e.target.value === "general"
                          ? "general"
                          : Number(e.target.value)
                      )
                    }
                    aria-label="Select carousel slide for comment"
                    className="rounded-lg border border-[#E5E7EB] px-2.5 py-1 text-xs font-medium text-[#111827]"
                  >
                    <option value="general">General post</option>
                    {currentVersion.assets.map((asset, idx) => (
                      <option key={asset.id} value={idx + 1}>
                        Slide {idx + 1}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Write a comment ..."
                  aria-label="Write a comment"
                  className="flex-1 rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
                />
                <button
                  type="submit"
                  aria-label="Send comment"
                  className="flex h-10 w-11 items-center justify-center rounded-xl bg-[#D900FF] text-white hover:bg-[#BF00E0] transition"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Bottom Decision Bar */}
      <div className="mt-6 rounded-2xl border border-[#E5E7EB] bg-white px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-[#111827]">Your decision</p>
          <p className="text-xs text-[#6B7280]">
            {canDecide
              ? "Approve this version, or request changes with a clear note for our team."
              : `Current status: ${item.currentStatus} (Version ${currentVersion.versionNumber}).`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={!canDecide}
            onClick={() => {
              setFeedbackError("");
              setChangesModalOpen(true);
            }}
            className="rounded-xl border border-[#D4B475] bg-white px-5 py-2.5 text-xs font-semibold text-[#926C2C] hover:bg-[#FFFBEB] disabled:opacity-45 transition"
          >
            Request changes
          </button>
          <button
            type="button"
            disabled={!canDecide}
            onClick={() => setApproveModalOpen(true)}
            className="rounded-xl bg-[#D900FF] px-6 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#BF00E0] disabled:opacity-45 transition"
          >
            Approve Post
          </button>
        </div>
      </div>

      {/* Approve Confirmation Modal */}
      <Modal
        open={approveModalOpen}
        onClose={() => setApproveModalOpen(false)}
        title="Confirm Post Approval"
        subtitle={`You are approving "${item.title}" (Version ${currentVersion.versionNumber}).`}
      >
        <p className="text-xs text-[#6B7280] leading-relaxed">
          Your approval will be recorded under <strong>{reviewerName}</strong>{" "}
          for Version {currentVersion.versionNumber}. If the team updates this
          post later, a new version will be sent for fresh approval.
        </p>
        <div className="mt-5 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={() => setApproveModalOpen(false)}
            className="rounded-full border border-[#E5E7EB] px-4 py-2 text-xs font-medium"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApproveConfirm}
            className="rounded-full bg-[#D900FF] px-5 py-2 text-xs font-semibold text-white hover:bg-[#BF00E0]"
          >
            Confirm Approval
          </button>
        </div>
      </Modal>

      {/* Request Changes Modal (Requires non-empty comment) */}
      <Modal
        open={changesModalOpen}
        onClose={() => setChangesModalOpen(false)}
        title="Request Changes"
        subtitle={`Describe what should be updated in Version ${currentVersion.versionNumber}.`}
      >
        <form onSubmit={handleRequestChangesSubmit} className="space-y-4">
          {feedbackError && (
            <div className="rounded-xl bg-[#FEF2F2] px-3.5 py-2 text-xs font-medium text-[#B91C1C]">
              {feedbackError}
            </div>
          )}
          <textarea
            rows={4}
            value={changeReason}
            onChange={(e) => setChangeReason(e.target.value)}
            placeholder="e.g. Please update the departure date on slide 2 to 18 January 2027."
            className="w-full rounded-xl border border-[#E5E7EB] p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
          />
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setChangesModalOpen(false)}
              className="rounded-full border border-[#E5E7EB] px-4 py-2 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#111827] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1F2937]"
            >
              Submit Change Request
            </button>
          </div>
        </form>
      </Modal>

      <ArtworkLightbox
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        assets={currentVersion.assets}
        activeIndex={activeSlideIndex}
        onChangeIndex={setActiveSlideIndex}
        title={item.title}
      />
    </ClientShell>
  );
}

export default function ClientItemReviewPage() {
  return (
    <Suspense fallback={null}>
      <ClientItemReviewInner />
    </Suspense>
  );
}
