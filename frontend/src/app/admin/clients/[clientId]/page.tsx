"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Link2, Plus } from "lucide-react";
import { AdminShell } from "@/components/shells/AdminShell";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ChannelPillOverlay } from "@/components/ui/ChannelBadge";
import { Modal } from "@/components/ui/Modal";
import { ReviewLinkModal } from "@/components/modals/ReviewLinkModal";
import { usePortal } from "@/context/PortalContext";

function AdminClientDetailInner() {
  const params = useParams<{ clientId: string }>();
  const { clients, campaigns, contentItems, addCampaign } = usePortal();

  const client =
    clients.find((c) => c.id === params.clientId) ?? clients[0];

  const clientCampaigns = useMemo(
    () => campaigns.filter((c) => c.clientId === client?.id),
    [campaigns, client?.id]
  );

  const [campaignTab, setCampaignTab] = useState<
    "active" | "previous" | "all"
  >("all");
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>(
    clientCampaigns[0]?.id ?? ""
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [newCampaignOpen, setNewCampaignOpen] = useState(false);

  // New Campaign form state
  const [campName, setCampName] = useState("February 2027 Campaign");
  const [campRange, setCampRange] = useState("Feb 1-28, 2027");
  const [campDue, setCampDue] = useState("Jan 25, 2027");

  if (!client) {
    return (
      <AdminShell>
        <p className="text-sm text-[#6B7280]">Client not found.</p>
      </AdminShell>
    );
  }

  const activeCampaigns = clientCampaigns.filter((c) => c.status === "Active");
  const previousCampaigns = clientCampaigns.filter(
    (c) => c.status !== "Active"
  );

  const visibleCampaigns =
    campaignTab === "active"
      ? activeCampaigns
      : campaignTab === "previous"
      ? previousCampaigns
      : clientCampaigns;

  const selectedCampaign =
    clientCampaigns.find((c) => c.id === selectedCampaignId) ??
    clientCampaigns[0];

  const campaignItems = useMemo(() => {
    const items = contentItems.filter(
      (i) => i.campaignId === selectedCampaign?.id
    );
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        i.channel.toLowerCase().includes(q)
    );
  }, [contentItems, selectedCampaign?.id, searchQuery]);

  const approvedCount = campaignItems.filter(
    (i) => i.currentStatus === "Approved"
  ).length;
  const awaitingCount = campaignItems.filter(
    (i) =>
      i.currentStatus === "Awaiting review" ||
      i.currentStatus === "Changes requested"
  ).length;

  // Latest feedback across selected campaign
  const latestFeedback = useMemo(() => {
    const allComments = campaignItems.flatMap((item) =>
      item.versions.flatMap((v) =>
        v.comments.map((c) => ({
          ...c,
          itemTitle: item.title,
          versionNumber: v.versionNumber,
          resolved:
            item.currentVersionNumber > v.versionNumber &&
            item.currentStatus === "Approved",
        }))
      )
    );
    return allComments.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0];
  }, [campaignItems]);

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!campName.trim()) return;
    const created = addCampaign({
      clientId: client.id,
      name: campName.trim(),
      month: 2,
      year: 2027,
      dateRangeLabel: campRange.trim() || "Feb 1-28, 2027",
      reviewDueDate: campDue.trim() || "Jan 25, 2027",
    });
    setSelectedCampaignId(created.id);
    setNewCampaignOpen(false);
  };

  return (
    <AdminShell searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      {/* Page Title */}
      <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#111827]">
        {client.name}
      </h1>

      {/* Breadcrumb & Primary CTA */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/clients"
            aria-label="Back to all clients"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E7EB] text-[#6B7280] hover:bg-[#F7F7F9] hover:text-[#111827] transition"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <p className="text-xs text-[#6B7280]">
              All clients &gt; {client.name}
            </p>
            <p className="text-base font-bold text-[#111827]">{client.name}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {selectedCampaign && (
            <button
              type="button"
              onClick={() => setLinkModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-4 py-2.5 text-sm font-semibold text-[#111827] hover:bg-[#F7F7F9] transition"
            >
              <Link2 className="h-4 w-4 text-[#D900FF]" />
              Review Link
            </button>
          )}
          <Link
            href={`/admin/content/new?campaignId=${selectedCampaign?.id ?? ""}`}
            className="inline-flex items-center gap-2 rounded-full bg-[#D900FF] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#BF00E0] transition"
          >
            <Plus className="h-4 w-4" />
            Create content
          </Link>
        </div>
      </div>

      {/* Campaigns Strip */}
      <section className="mt-6 rounded-2xl border border-[#E5E7EB] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-5">
            <h2 className="text-base font-bold text-[#111827]">Campaigns</h2>
            <div className="flex items-center gap-4 text-xs font-medium">
              <button
                type="button"
                onClick={() => setCampaignTab("active")}
                className={`pb-1 transition ${
                  campaignTab === "active"
                    ? "border-b-2 border-[#D900FF] text-[#B800DB] font-semibold"
                    : "text-[#6B7280] hover:text-[#111827]"
                }`}
              >
                Active({String(activeCampaigns.length).padStart(2, "0")})
              </button>
              <button
                type="button"
                onClick={() => setCampaignTab("previous")}
                className={`pb-1 transition ${
                  campaignTab === "previous"
                    ? "border-b-2 border-[#D900FF] text-[#B800DB] font-semibold"
                    : "text-[#6B7280] hover:text-[#111827]"
                }`}
              >
                Previous Campaigns ({previousCampaigns.length})
              </button>
              <button
                type="button"
                onClick={() => setCampaignTab("all")}
                className={`pb-1 transition ${
                  campaignTab === "all"
                    ? "border-b-2 border-[#D900FF] text-[#B800DB] font-semibold"
                    : "text-[#6B7280] hover:text-[#111827]"
                }`}
              >
                All Campaigns ({clientCampaigns.length})
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setNewCampaignOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111827] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1F2937] transition"
          >
            <Plus className="h-3.5 w-3.5" />
            New campaign
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {visibleCampaigns.map((camp) => {
            const items = contentItems.filter((i) => i.campaignId === camp.id);
            const campApproved = items.filter(
              (i) => i.currentStatus === "Approved"
            ).length;
            const pct =
              items.length > 0
                ? Math.round((campApproved / items.length) * 100)
                : camp.status === "Completed"
                ? 100
                : 0;
            const isSelected = selectedCampaign?.id === camp.id;

            return (
              <button
                key={camp.id}
                type="button"
                onClick={() => setSelectedCampaignId(camp.id)}
                className={`rounded-xl p-4 text-left transition border ${
                  isSelected
                    ? "border-[#D900FF]/40 bg-[#FBF2FF]"
                    : "border-[#E5E7EB] bg-[#FAFAFC] hover:bg-[#F3F4F6]"
                }`}
              >
                <p className="text-sm font-bold text-[#111827]">{camp.name}</p>
                <p className="mt-0.5 text-[11px] text-[#6B7280]">
                  {camp.dateRangeLabel}
                </p>
                <div className="mt-4 flex items-center justify-between text-[11px]">
                  <span className="font-medium text-[#111827]">
                    {items.length} posts
                  </span>
                  <span
                    className={`font-semibold ${
                      isSelected ? "text-[#B800DB]" : "text-[#111827]"
                    }`}
                  >
                    {pct}% complete
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected Campaign Hero + Latest Feedback */}
      {selectedCampaign && (
        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-8 overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white">
            <div
              className="relative h-40 w-full bg-cover bg-center p-5 flex flex-col justify-end text-white"
              style={{
                backgroundImage: `linear-gradient(to top, rgba(15,11,20,0.88), rgba(15,11,20,0.25)), url("${selectedCampaign.bannerUrl}")`,
              }}
            >
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold">{client.name}</span>
                <span className="rounded-full bg-[#6B21A8] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                  {selectedCampaign.status} campaign
                </span>
              </div>
              <h3 className="mt-1 text-xl font-bold">
                {selectedCampaign.name}
              </h3>
              <p className="text-xs text-white/80">
                {selectedCampaign.dateRangeLabel} • {campaignItems.length}{" "}
                social posts
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#F0F0F4] px-4 py-3.5">
              <div className="px-3 py-1">
                <p className="text-[11px] text-[#6B7280]">Total Content</p>
                <p className="mt-0.5 text-lg font-bold text-[#111827] tabular-nums">
                  {campaignItems.length}
                </p>
              </div>
              <div className="px-3 py-1">
                <p className="text-[11px] text-[#6B7280]">Approved</p>
                <p className="mt-0.5 text-lg font-bold text-emerald-700 tabular-nums">
                  {approvedCount}
                </p>
              </div>
              <div className="px-3 py-1">
                <p className="text-[11px] text-[#6B7280]">Awaiting</p>
                <p className="mt-0.5 text-lg font-bold text-[#111827] tabular-nums">
                  {awaitingCount}
                </p>
              </div>
              <div className="px-3 py-1">
                <p className="text-[11px] text-[#6B7280]">Review Due</p>
                <p className="mt-0.5 text-sm font-bold text-[#111827]">
                  {selectedCampaign.reviewDueDate}
                </p>
              </div>
            </div>
          </div>

          {/* Latest Feedback Card */}
          <div className="lg:col-span-4 rounded-2xl border border-[#E5E7EB] bg-white p-5 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#111827]">
                Latest feedback
              </h3>
              {latestFeedback ? (
                <div className="mt-4">
                  <p className="text-xs font-semibold text-[#111827] leading-relaxed">
                    &ldquo;{latestFeedback.commentText}&rdquo;
                  </p>
                  <p className="mt-2 text-[11px] text-[#6B7280]">
                    {latestFeedback.reviewerName} •{" "}
                    {latestFeedback.resolved
                      ? "Resolved in newer version"
                      : `Version ${latestFeedback.versionNumber}`}
                  </p>
                </div>
              ) : (
                <p className="mt-4 text-xs text-[#6B7280]">
                  No client feedback recorded for this campaign yet.
                </p>
              )}
            </div>

            <Link
              href="/admin/feedback"
              className="mt-4 pt-3 border-t border-[#F0F0F4] text-center text-xs font-semibold text-[#B800DB] hover:underline"
            >
              View all feedback &gt;
            </Link>
          </div>
        </div>
      )}

      {/* Campaigns Content Grid */}
      <section className="mt-7">
        <h2 className="text-lg font-bold text-[#111827]">Campaigns Content</h2>

        {campaignItems.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-[#D1D5DB] p-10 text-center">
            <p className="text-sm font-semibold text-[#111827]">
              No content items in this campaign yet
            </p>
            <p className="mt-1 text-xs text-[#6B7280]">
              Add your first post, carousel, or article to send for client
              review.
            </p>
            <Link
              href={`/admin/content/new?campaignId=${
                selectedCampaign?.id ?? ""
              }`}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#D900FF] px-5 py-2 text-xs font-semibold text-white hover:bg-[#BF00E0]"
            >
              <Plus className="h-3.5 w-3.5" />
              Create content
            </Link>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {campaignItems.map((item) => {
              const currentVer = item.versions.find(
                (v) => v.versionNumber === item.currentVersionNumber
              );
              const cover = currentVer?.assets[0]?.url;

              return (
                <Link
                  key={item.id}
                  href={`/admin/content/${item.id}`}
                  className="group overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white hover:border-[#D900FF]/60 hover:shadow-md transition"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#14151A]">
                    {cover && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={cover}
                        alt={item.title}
                        className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                    )}
                    <div className="absolute left-3 top-3">
                      <ChannelPillOverlay channel={item.channel} />
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280]">
                        {item.channel} . {item.contentType}
                      </span>
                      <StatusBadge
                        status={item.currentStatus}
                        versionNumber={item.currentVersionNumber}
                      />
                    </div>
                    <h3 className="mt-1.5 text-sm font-bold text-[#111827] truncate">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-[11px] text-[#6B7280]">
                      {item.plannedDateLabel} - {item.plannedTimeLabel}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Modals */}
      {selectedCampaign && (
        <ReviewLinkModal
          open={linkModalOpen}
          onClose={() => setLinkModalOpen(false)}
          campaignId={selectedCampaign.id}
          campaignName={`${client.name} — ${selectedCampaign.name}`}
        />
      )}

      <Modal
        open={newCampaignOpen}
        onClose={() => setNewCampaignOpen(false)}
        title="Create New Monthly Campaign"
        subtitle={`Add a campaign workspace for ${client.name}.`}
      >
        <form onSubmit={handleCreateCampaign} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#111827]">
              Campaign Name
            </label>
            <input
              type="text"
              value={campName}
              onChange={(e) => setCampName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#111827]">
                Date Range
              </label>
              <input
                type="text"
                value={campRange}
                onChange={(e) => setCampRange(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111827]">
                Review Due Date
              </label>
              <input
                type="text"
                value={campDue}
                onChange={(e) => setCampDue(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setNewCampaignOpen(false)}
              className="rounded-full border border-[#E5E7EB] px-4 py-2 text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#D900FF] px-5 py-2 text-sm font-semibold text-white hover:bg-[#BF00E0]"
            >
              Create Campaign
            </button>
          </div>
        </form>
      </Modal>
    </AdminShell>
  );
}

export default function AdminClientDetailPage() {
  return (
    <Suspense fallback={null}>
      <AdminClientDetailInner />
    </Suspense>
  );
}
