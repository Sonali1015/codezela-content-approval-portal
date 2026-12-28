"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, Calendar } from "lucide-react";
import { ClientShell } from "@/components/shells/ClientShell";
import { RevokedLinkState } from "@/components/client/RevokedLinkState";
import { ChannelIcon } from "@/components/ui/ChannelBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { usePortal } from "@/context/PortalContext";

function ClientCampaignScheduleInner() {
  const params = useParams<{ token: string }>();
  const { reviewLinks, campaigns, contentItems } = usePortal();

  const link = reviewLinks.find((l) => l.token === params.token);
  if (!link) return <RevokedLinkState reason="invalid" />;
  if (link.isRevoked) return <RevokedLinkState reason="revoked" />;

  const campaign = campaigns.find((c) => c.id === link.campaignId);
  const items = contentItems
    .filter(
      (i) => i.campaignId === link.campaignId && i.currentStatus !== "Draft"
    )
    .sort(
      (a, b) =>
        new Date(a.plannedPublicationAt).getTime() -
        new Date(b.plannedPublicationAt).getTime()
    );

  return (
    <ClientShell token={params.token}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#111827]">
            Campaign Schedule
          </h1>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            {campaign?.name} ({campaign?.dateRangeLabel})
          </p>
        </div>

        <span className="inline-flex items-center gap-2 rounded-full bg-[#FBF2FF] px-4 py-2 text-xs font-semibold text-[#B800DB]">
          <Calendar className="h-3.5 w-3.5" />
          {items.length} Scheduled Posts
        </span>
      </div>

      <div className="mt-6 space-y-3">
        {items.map((item) => (
          <Link
            key={item.id}
            href={`/review/${params.token}/item/${item.id}`}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-4 hover:border-[#D900FF]/60 hover:shadow-sm transition"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F7F7F9]">
                <ChannelIcon channel={item.channel} className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#111827] truncate">
                  {item.title}
                </p>
                <p className="text-xs text-[#6B7280]">
                  {item.channel} • {item.contentType} • {item.plannedDateLabel}{" "}
                  at {item.plannedTimeLabel}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <StatusBadge
                status={item.currentStatus}
                versionNumber={item.currentVersionNumber}
              />
              <ArrowRight className="h-4 w-4 text-[#B800DB]" />
            </div>
          </Link>
        ))}
      </div>
    </ClientShell>
  );
}

export default function ClientCampaignSchedulePage() {
  return (
    <Suspense fallback={null}>
      <ClientCampaignScheduleInner />
    </Suspense>
  );
}
