"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, Calendar, FileEdit, Layers } from "lucide-react";
import { ClientShell } from "@/components/shells/ClientShell";
import { RevokedLinkState } from "@/components/client/RevokedLinkState";
import { KpiCard } from "@/components/ui/KpiCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ChannelPillOverlay } from "@/components/ui/ChannelBadge";
import { usePortal } from "@/context/PortalContext";

function ClientDashboardInner() {
  const params = useParams<{ token: string }>();
  const { reviewLinks, campaigns, contentItems, loadReviewWorkspace } =
    usePortal();
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (params.token) {
      void loadReviewWorkspace(params.token);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.token]);

  const link = reviewLinks.find((l) => l.token === params.token);
  const campaign = campaigns.find((c) => c.id === link?.campaignId);

  const campaignItems = useMemo(() => {
    if (!link) return [];
    const items = contentItems.filter(
      (i) => i.campaignId === link.campaignId && i.currentStatus !== "Draft"
    );
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        i.channel.toLowerCase().includes(q)
    );
  }, [contentItems, link, searchQuery]);

  if (!link) return <RevokedLinkState reason="invalid" />;
  if (link.isRevoked) return <RevokedLinkState reason="revoked" />;

  const pendingCount = campaignItems.filter(
    (i) => i.currentStatus === "Awaiting review"
  ).length;
  const changesCount = campaignItems.filter(
    (i) => i.currentStatus === "Changes requested"
  ).length;

  return (
    <ClientShell
      token={params.token}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#111827]">
            Campaign Review
          </h1>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            {campaign?.name ?? "January 2027 Campaign"}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full bg-[#D900FF] px-4 py-2 text-xs font-semibold text-white shadow-sm">
          <Calendar className="h-3.5 w-3.5" />
          Review Deadline: {campaign?.reviewDueDate ?? "Jan 31, 2027"}
        </div>
      </div>

      {/* 3 Dark KPI Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard
          value={campaignItems.length}
          label="Total Items"
          icon={<Layers className="h-4 w-4" />}
        />
        <KpiCard
          value={pendingCount}
          label="Pending"
          tone="danger"
          icon={<AlertCircle className="h-4 w-4" />}
        />
        <KpiCard
          value={changesCount}
          label="Changes Requested"
          icon={<FileEdit className="h-4 w-4" />}
        />
      </div>

      {/* Content Items Grid */}
      <section className="mt-7">
        <h2 className="text-lg font-bold text-[#111827]">Content Items</h2>

        {campaignItems.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-[#D1D5DB] p-10 text-center text-xs text-[#6B7280]">
            No content items are currently ready for review in this campaign.
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {campaignItems.map((item) => {
              const ver = item.versions.find(
                (v) => v.versionNumber === item.currentVersionNumber
              );
              const cover = ver?.assets[0]?.url;
              const isApproved = item.currentStatus === "Approved";

              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white hover:shadow-md transition"
                >
                  <div>
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#14151A]">
                      {cover && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={cover}
                          alt={item.title}
                          className="h-full w-full object-cover"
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
                      <h3 className="mt-1.5 text-sm font-bold text-[#111827]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-[11px] text-[#6B7280]">
                        {item.plannedDateLabel} - {item.plannedTimeLabel}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 pb-4">
                    <Link
                      href={`/review/${params.token}/item/${item.id}`}
                      className={`block w-full rounded-full border py-2.5 text-center text-xs font-semibold transition ${
                        isApproved
                          ? "border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#F9FAFB]"
                          : "border-[#111827]/20 bg-white text-[#111827] hover:border-[#D900FF] hover:text-[#B800DB]"
                      }`}
                    >
                      {isApproved ? "View approved post" : "Review Post"}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </ClientShell>
  );
}

export default function ClientDashboardPage() {
  return (
    <Suspense fallback={null}>
      <ClientDashboardInner />
    </Suspense>
  );
}
