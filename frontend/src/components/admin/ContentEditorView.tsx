"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Calendar,
  CheckCircle2,
  Clock,
  Save,
  Send,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { AdminShell } from "@/components/shells/AdminShell";
import { SocialPreviewCard } from "@/components/ui/SocialPreviewCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ArtworkLightbox } from "@/components/ui/ArtworkLightbox";
import { usePortal } from "@/context/PortalContext";
import { ARTWORK } from "@/lib/artwork";
import { getApiBaseUrl } from "@/lib/api";
import {
  ContentAsset,
  ContentItem,
  ContentType,
  SocialChannel,
} from "@/types/portal";

interface ContentEditorViewProps {
  existingItem?: ContentItem;
  defaultCampaignId?: string;
}

export function ContentEditorView({
  existingItem,
  defaultCampaignId,
}: ContentEditorViewProps) {
  const router = useRouter();
  const {
    clients,
    campaigns,
    createContentItem,
    createNewVersion,
    submitDraftForReview,
  } = usePortal();

  const initialCampaign =
    campaigns.find((c) => c.id === existingItem?.campaignId) ??
    campaigns.find((c) => c.id === defaultCampaignId) ??
    campaigns[0];

  const currentVersion = existingItem?.versions.find(
    (v) => v.versionNumber === existingItem.currentVersionNumber
  );

  const [activeTab, setActiveTab] = useState<"details" | "history">("details");
  const [campaignId, setCampaignId] = useState(initialCampaign?.id ?? "");
  const [title, setTitle] = useState(existingItem?.title ?? "");
  const [channel, setChannel] = useState<SocialChannel | "">(
    existingItem?.channel ?? ""
  );
  const [contentType, setContentType] = useState<ContentType>(
    existingItem?.contentType ?? "Single Image"
  );
  const [publishDay, setPublishDay] = useState(
    existingItem
      ? String(new Date(existingItem.plannedPublicationAt).getDate()).padStart(
        2,
        "0"
      )
      : "25"
  );
  const [publishTime, setPublishTime] = useState(
    existingItem?.plannedTimeLabel ?? "10:00 AM"
  );
  const [captionText, setCaptionText] = useState(
    currentVersion?.captionText ?? ""
  );
  const [hashtags, setHashtags] = useState(
    currentVersion?.hashtags ?? ""
  );
  const [assets, setAssets] = useState<ContentAsset[]>(
    currentVersion?.assets ?? []
  );
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [error, setError] = useState("");
  const [savedNotice, setSavedNotice] = useState("");

  const campaign = campaigns.find((c) => c.id === campaignId);
  const client = clients.find((cl) => cl.id === campaign?.clientId);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setError("");
    setUploading(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((file) => formData.append("files", file));

      const res = await fetch(`${getApiBaseUrl()}/api/admin/uploads`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const payload = await res.json().catch(() => null);

      if (!res.ok || !payload?.success) {
        throw new Error(
          payload?.error?.message || "Failed to upload selected file(s)."
        );
      }

      const uploadedAssets: ContentAsset[] = (
        payload.data.assets as Array<{
          storageKey: string;
          fileName: string;
          mimeType: string;
          fileSizeLabel: string;
          url: string;
        }>
      ).map((a, idx) => ({
        id: `upload-${Date.now()}-${idx}`,
        storageKey: a.storageKey,
        fileName: a.fileName,
        mimeType: a.mimeType,
        fileSizeLabel: a.fileSizeLabel,
        url: a.url.startsWith("/api/") ? `${getApiBaseUrl()}${a.url}` : a.url,
        slideOrder:
          contentType === "Carousel" ? assets.length + idx + 1 : undefined,
        slideLabel: a.fileName,
      }));

      if (contentType === "Carousel") {
        setAssets((prev) => [...prev, ...uploadedAssets]);
      } else {
        setAssets([uploadedAssets[0]]);
        setActiveSlideIndex(0);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Upload failed. Please check file type and size (max 25 MB)."
      );
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const addCarouselSlidePreset = () => {
    const presets = [ARTWORK.sriLanka1, ARTWORK.sriLanka2, ARTWORK.sriLanka3];
    const nextIdx = assets.length % presets.length;
    setAssets((prev) => [
      ...prev,
      {
        id: `slide-${Date.now()}`,
        fileName: `carousel-slide-${prev.length + 1}.png`,
        mimeType: "image/png",
        fileSizeLabel: "1.9 MB",
        url: presets[nextIdx],
        slideOrder: prev.length + 1,
        slideLabel: `Slide ${prev.length + 1}`,
      },
    ]);
  };

  const moveSlide = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= assets.length) return;
    const copy = [...assets];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setAssets(
      copy.map((a, idx) => ({
        ...a,
        slideOrder: contentType === "Carousel" ? idx + 1 : undefined,
      }))
    );
    setActiveSlideIndex(target);
  };

  const removeSlide = (index: number) => {
    if (assets.length <= 1) return;
    const next = assets
      .filter((_, idx) => idx !== index)
      .map((a, idx) => ({
        ...a,
        slideOrder: contentType === "Carousel" ? idx + 1 : undefined,
      }));
    setAssets(next);
    setActiveSlideIndex(0);
  };

  const handleSave = async (sendForReview: boolean) => {
    if (!campaignId) {
      setError("Please select a campaign first.");
      return;
    }
    if (!title.trim()) {
      setError("Please enter a clear internal content title.");
      return;
    }
    if (!channel) {
      setError("Please select a social channel (Instagram, Facebook, or LinkedIn).");
      return;
    }
    if (!captionText.trim()) {
      setError("Please enter a caption or article text for client review.");
      return;
    }
    setError("");

    const targetYear = campaign?.year ?? 2027;
    const targetMonth = campaign?.month ?? 1;
    const maxDay = new Date(targetYear, targetMonth, 0).getDate();
    const dayNum = Math.min(maxDay, Math.max(1, parseInt(publishDay, 10) || 25));
    const monthStr = String(targetMonth).padStart(2, "0");
    const dayStr = String(dayNum).padStart(2, "0");
    const pubDate = new Date(`${targetYear}-${monthStr}-${dayStr}T10:00:00`);
    const dateLabel = pubDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    if (!existingItem) {
      if (saving) return;
      setSaving(true);
      try {
        const created = await createContentItem({
          campaignId,
          title: title.trim(),
          channel,
          contentType,
          plannedPublicationAt: pubDate.toISOString(),
          plannedDateLabel: dateLabel,
          plannedTimeLabel: publishTime,
          captionText: captionText.trim(),
          hashtags: hashtags.trim(),
          assets,
          status: sendForReview ? "Awaiting review" : "Draft",
        });
        router.push(`/admin/content/${created.id}`);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to save content item. Please try again."
        );
      } finally {
        setSaving(false);
      }
      return;
    }

    // Existing item: if currently Draft and nothing changed, or creating a new version
    if (existingItem.currentStatus === "Draft" && sendForReview) {
      submitDraftForReview(existingItem.id);
      setSavedNotice("Draft submitted for client review.");
      return;
    }

    createNewVersion(existingItem.id, {
      captionText: captionText.trim(),
      hashtags: hashtags.trim(),
      assets,
      sendForReview,
    });
    setSavedNotice(
      sendForReview
        ? `Version ${existingItem.currentVersionNumber + 1} created and sent for review.`
        : `Version ${existingItem.currentVersionNumber + 1} saved as Draft.`
    );
  };

  return (
    <AdminShell>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#111827]">
          {existingItem ? "Edit Content" : "Create Content"}
        </h1>
        {existingItem && (
          <StatusBadge
            status={existingItem.currentStatus}
            versionNumber={existingItem.currentVersionNumber}
          />
        )}
      </div>

      {/* Subheader & Action Buttons */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href={
              client ? `/admin/clients/${client.id}` : "/admin/dashboard"
            }
            aria-label="Back"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E7EB] text-[#6B7280] hover:bg-[#F7F7F9]"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <p className="text-xs text-[#6B7280]">
              {client?.name} &gt; {campaign?.name}
            </p>
            <p className="text-base font-bold text-[#111827]">
              {existingItem
                ? `${existingItem.title} (v${existingItem.currentVersionNumber})`
                : "Create New Content"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleSave(false)}
            className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-4 py-2.5 text-xs font-semibold text-[#111827] hover:bg-[#F7F7F9] transition"
          >
            <Save className="h-3.5 w-3.5" />
            {existingItem ? "Save New Version (Draft)" : "Save Draft"}
          </button>
          <button
            type="button"
            onClick={() => handleSave(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[#D900FF] px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#BF00E0] transition"
          >
            <Send className="h-3.5 w-3.5" />
            {existingItem ? "Submit Revision for Review" : "Send for review"}
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-xl bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#B91C1C]">
          {error}
        </div>
      )}
      {savedNotice && (
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#F3E8FF] px-4 py-3 text-xs font-semibold text-[#7E22CE]">
          <CheckCircle2 className="h-4 w-4" />
          {savedNotice}
        </div>
      )}

      {/* Main Split Grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Form / Version History */}
        <div className="lg:col-span-7 rounded-2xl border border-[#E5E7EB] bg-white p-5 sm:p-6">
          {/* Tabs */}
          <div className="flex items-center gap-6 border-b border-[#E5E7EB]">
            <button
              type="button"
              onClick={() => setActiveTab("details")}
              className={`pb-3 text-sm font-semibold transition ${activeTab === "details"
                ? "border-b-2 border-[#D900FF] text-[#B800DB]"
                : "text-[#6B7280] hover:text-[#111827]"
                }`}
            >
              Content Details
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("history")}
              className={`pb-3 text-sm font-semibold transition ${activeTab === "history"
                ? "border-b-2 border-[#D900FF] text-[#B800DB]"
                : "text-[#6B7280] hover:text-[#111827]"
                }`}
            >
              Version History ({existingItem?.versions.length ?? 1})
            </button>
          </div>

          {activeTab === "details" ? (
            <div className="mt-5 space-y-5">
              {!existingItem && (
                <div>
                  <label className="block text-xs font-bold text-[#111827]">
                    Campaign
                  </label>
                  <select
                    value={campaignId}
                    onChange={(e) => setCampaignId(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
                  >
                    {campaigns.map((camp) => {
                      const cl = clients.find((c) => c.id === camp.clientId);
                      return (
                        <option key={camp.id} value={camp.id}>
                          {cl?.name} — {camp.name}
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#111827]">
                  Content title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Give this post a clear internal title"
                  className="mt-1.5 w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                <div>
                  <label className="block text-xs font-bold text-[#111827]">
                    Social channel
                  </label>
                  <select
                    value={channel}
                    onChange={(e) =>
                      setChannel(e.target.value as SocialChannel | "")
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#E5E7EB] px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
                  >
                    <option value="">Select channel...</option>
                    <option value="Instagram">Instagram</option>
                    <option value="Facebook">Facebook</option>
                    <option value="LinkedIn">LinkedIn</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111827]">
                    Format
                  </label>
                  <select
                    value={contentType}
                    onChange={(e) =>
                      setContentType(e.target.value as ContentType)
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#E5E7EB] px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
                  >
                    <option value="Single Image">Single Image</option>
                    <option value="Carousel">Carousel</option>
                    <option value="Article Post">Article Post</option>
                    <option value="Video">Video</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111827]">
                    Publish day
                  </label>
                  <div className="relative mt-1.5">
                    <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
                    <input
                      type="text"
                      value={publishDay}
                      onChange={(e) => setPublishDay(e.target.value)}
                      className="w-full rounded-xl border border-[#E5E7EB] py-2.5 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111827]">
                    Time
                  </label>
                  <div className="relative mt-1.5">
                    <Clock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
                    <input
                      type="text"
                      value={publishTime}
                      onChange={(e) => setPublishTime(e.target.value)}
                      className="w-full rounded-xl border border-[#E5E7EB] py-2.5 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-[#111827]">
                    Caption
                  </label>
                  <span className="text-[11px] text-[#9CA3AF]">
                    {captionText.length} characters
                  </span>
                </div>
                <textarea
                  rows={4}
                  value={captionText}
                  onChange={(e) => setCaptionText(e.target.value)}
                  placeholder="Write a caption your client can review ..."
                  className="mt-1.5 w-full rounded-xl border border-[#E5E7EB] p-3.5 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111827]">
                  Hashtags
                </label>
                <input
                  type="text"
                  value={hashtags}
                  onChange={(e) => setHashtags(e.target.value)}
                  placeholder="#Travel #BaursTravels"
                  className="mt-1.5 w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm text-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
                />
              </div>

              {/* Artwork & Carousel Slides */}
              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-[#111827]">
                    Artwork &amp; attachments
                  </label>
                  {contentType === "Carousel" && (
                    <button
                      type="button"
                      onClick={addCarouselSlidePreset}
                      className="text-xs font-semibold text-[#B800DB] hover:underline"
                    >
                      + Add Carousel Slide
                    </button>
                  )}
                </div>

                <label className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[#D1D5DB] bg-[#F7F7F9] px-4 py-6 text-center hover:border-[#D900FF] transition">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-xs text-[#6B7280]">
                    <UploadCloud className="h-5 w-5" />
                  </span>
                  <p className="mt-2.5 text-xs font-medium text-[#6B7280]">
                    <span className="font-semibold text-[#D900FF]">
                      {uploading ? "Uploading privately..." : "Click to upload"}
                    </span>{" "}
                    or drag and drop
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#9CA3AF]">
                    JPG, PNG, WebP, GIF, MP4, WebM, MOV up to 25MB
                  </p>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
                    multiple={contentType === "Carousel"}
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </label>

                {/* Uploaded Slide List / Reordering */}
                {assets.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {assets.map((asset, idx) => (
                      <div
                        key={asset.id}
                        className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-xs ${idx === activeSlideIndex
                          ? "border-[#D900FF]/50 bg-[#FBF2FF]"
                          : "border-[#E5E7EB] bg-white"
                          }`}
                      >
                        <button
                          type="button"
                          onClick={() => setActiveSlideIndex(idx)}
                          className="flex items-center gap-2.5 min-w-0 text-left"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={asset.url}
                            alt={asset.fileName}
                            className="h-9 w-9 rounded-lg object-cover bg-[#14151A]"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[#111827]">
                              {contentType === "Carousel"
                                ? `Slide ${idx + 1}: ${asset.fileName}`
                                : asset.fileName}
                            </p>
                            <p className="text-[10px] text-[#6B7280]">
                              {asset.fileSizeLabel}
                            </p>
                          </div>
                        </button>

                        {contentType === "Carousel" && (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveSlide(idx, -1)}
                              disabled={idx === 0}
                              aria-label="Move slide up"
                              className="rounded-lg p-1.5 text-[#6B7280] hover:bg-white disabled:opacity-30"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveSlide(idx, 1)}
                              disabled={idx === assets.length - 1}
                              aria-label="Move slide down"
                              className="rounded-lg p-1.5 text-[#6B7280] hover:bg-white disabled:opacity-30"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeSlide(idx)}
                              disabled={assets.length <= 1}
                              aria-label="Remove slide"
                              className="rounded-lg p-1.5 text-[#DC2626] hover:bg-white disabled:opacity-30"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Version History Tab */
            <div className="mt-5 space-y-4">
              {!existingItem ? (
                <p className="text-xs text-[#6B7280]">
                  Version 1 will be created once you save or send this item for
                  review.
                </p>
              ) : (
                [...existingItem.versions]
                  .sort((a, b) => b.versionNumber - a.versionNumber)
                  .map((ver) => {
                    const isCurrent =
                      ver.versionNumber === existingItem.currentVersionNumber;
                    return (
                      <div
                        key={ver.id}
                        className={`rounded-2xl border p-4 ${isCurrent
                          ? "border-[#D900FF]/40 bg-[#FBF2FF]/40"
                          : "border-[#E5E7EB] bg-white"
                          }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="rounded-full bg-[#111827] px-2.5 py-0.5 text-[11px] font-bold text-white">
                              Version {ver.versionNumber}
                            </span>
                            {isCurrent && (
                              <span className="text-[11px] font-semibold text-[#B800DB]">
                                Current Version
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-[#6B7280]">
                            Submitted by {ver.createdByTeamUser} •{" "}
                            {new Date(ver.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        <p className="mt-2.5 text-xs text-[#374151] leading-relaxed">
                          {ver.captionText}
                        </p>

                        {ver.decision && (
                          <div className="mt-3 rounded-xl bg-[#F7F7F9] px-3 py-2 text-xs">
                            <span className="font-semibold text-[#111827]">
                              Decision ({ver.decision.reviewerName}):{" "}
                            </span>
                            <span
                              className={
                                ver.decision.decision === "approved"
                                  ? "font-semibold text-emerald-700"
                                  : "font-semibold text-[#B45309]"
                              }
                            >
                              {ver.decision.decision === "approved"
                                ? "Approved"
                                : "Changes requested"}
                            </span>
                            {ver.decision.comment && (
                              <p className="mt-1 text-[#374151]">
                                {ver.decision.comment}
                              </p>
                            )}
                          </div>
                        )}

                        {ver.comments.length > 0 && (
                          <div className="mt-3 space-y-1.5 border-t border-[#F0F0F4] pt-2.5">
                            {ver.comments.map((c) => (
                              <div
                                key={c.id}
                                className="text-xs text-[#4B5563]"
                              >
                                <span className="font-semibold text-[#111827]">
                                  {c.reviewerName}
                                </span>
                                {c.slideOrder && (
                                  <span className="ml-1.5 rounded bg-[#F3E8FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#9333EA]">
                                    Slide {c.slideOrder}
                                  </span>
                                )}
                                : {c.commentText}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })
              )}
            </div>
          )}
        </div>

        {/* Right Live Social Preview */}
        <div className="lg:col-span-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#111827]">
              Live Social Preview
            </span>
            <span className="rounded-full bg-[#FBF2FF] px-3.5 py-1 text-xs font-semibold text-[#111827]">
              {channel || "Select channel"}
            </span>
          </div>

          <SocialPreviewCard
            clientName={client?.name ?? "Client Brand"}
            handle={client?.handle ?? "clienthandle"}
            channel={channel || "Instagram"}
            assets={assets}
            captionText={captionText}
            hashtags={hashtags}
            activeSlideIndex={activeSlideIndex}
            onChangeSlide={setActiveSlideIndex}
            onEnlarge={() => setLightboxOpen(true)}
          />
        </div>
      </div>

      <ArtworkLightbox
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        assets={assets}
        activeIndex={activeSlideIndex}
        onChangeIndex={setActiveSlideIndex}
        title={title || "Content Preview"}
      />
    </AdminShell>
  );
}
