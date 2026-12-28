"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, MessageSquare } from "lucide-react";
import { AdminShell } from "@/components/shells/AdminShell";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { usePortal } from "@/context/PortalContext";

export default function AdminFeedbackPage() {
  const { clients, campaigns, contentItems } = usePortal();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  const feedbackRows = useMemo(() => {
    const rows = contentItems.flatMap((item) => {
      const camp = campaigns.find((c) => c.id === item.campaignId);
      const client = clients.find((cl) => cl.id === camp?.clientId);
      return item.versions.flatMap((v) =>
        v.comments.map((comment) => ({
          id: comment.id,
          itemId: item.id,
          itemTitle: item.title,
          channel: item.channel,
          currentStatus: item.currentStatus,
          currentVersion: item.currentVersionNumber,
          versionNumber: v.versionNumber,
          clientName: client?.name ?? "",
          campaignName: camp?.name ?? "",
          reviewerName: comment.reviewerName,
          commentText: comment.commentText,
          slideOrder: comment.slideOrder,
          createdAt: comment.createdAt,
        }))
      );
    });

    return rows
      .filter((r) => {
        if (
          statusFilter !== "All" &&
          r.currentStatus !== statusFilter
        ) {
          return false;
        }
        const q = searchQuery.trim().toLowerCase();
        if (
          q &&
          !r.commentText.toLowerCase().includes(q) &&
          !r.itemTitle.toLowerCase().includes(q) &&
          !r.clientName.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [clients, campaigns, contentItems, searchQuery, statusFilter]);

  return (
    <AdminShell searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#111827]">
            Feedback Center
          </h1>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            Track every client comment, slide note, and change request tied to
            its exact version.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              "All",
              "Changes requested",
              "Awaiting review",
              "Approved",
            ] as const
          ).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                statusFilter === status
                  ? "bg-[#111827] text-white"
                  : "bg-[#F7F7F9] text-[#6B7280] hover:text-[#111827]"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {feedbackRows.map((row) => (
          <div
            key={row.id}
            className="rounded-2xl border border-[#E5E7EB] bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-[#111827]">
                  {row.clientName}
                </span>
                <span className="text-[#9CA3AF]">•</span>
                <span className="text-[#6B7280]">{row.campaignName}</span>
                <span className="rounded-full bg-[#111827] px-2 py-0.5 text-[10px] font-semibold text-white">
                  v{row.versionNumber}
                </span>
                {row.slideOrder && (
                  <span className="rounded-full bg-[#F3E8FF] px-2.5 py-0.5 text-[10px] font-semibold text-[#9333EA]">
                    Slide {row.slideOrder}
                  </span>
                )}
                <StatusBadge
                  status={row.currentStatus}
                  versionNumber={row.currentVersion}
                />
              </div>

              <p className="text-sm font-semibold text-[#111827]">
                {row.itemTitle}{" "}
                <span className="text-xs font-normal text-[#6B7280]">
                  ({row.channel})
                </span>
              </p>

              <p className="text-xs text-[#374151] flex items-start gap-2">
                <MessageSquare className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#D900FF]" />
                <span>
                  <strong className="text-[#111827]">
                    {row.reviewerName}:
                  </strong>{" "}
                  &ldquo;{row.commentText}&rdquo;
                </span>
              </p>
            </div>

            <Link
              href={`/admin/content/${row.itemId}`}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#D900FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#BF00E0] transition"
            >
              Open Item
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ))}

        {feedbackRows.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[#D1D5DB] p-10 text-center text-xs text-[#6B7280]">
            No feedback entries match your current filter.
          </div>
        )}
      </div>
    </AdminShell>
  );
}
