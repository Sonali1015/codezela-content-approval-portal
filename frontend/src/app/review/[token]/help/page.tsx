"use client";

import React, { Suspense } from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, Layers, MessageSquare } from "lucide-react";
import { ClientShell } from "@/components/shells/ClientShell";
import { RevokedLinkState } from "@/components/client/RevokedLinkState";
import { usePortal } from "@/context/PortalContext";

function ClientHelpInner() {
  const params = useParams<{ token: string }>();
  const { reviewLinks } = usePortal();

  const link = reviewLinks.find((l) => l.token === params.token);
  if (!link) return <RevokedLinkState reason="invalid" />;
  if (link.isRevoked) return <RevokedLinkState reason="revoked" />;

  return (
    <ClientShell token={params.token}>
      <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#111827]">
        How Content Review Works
      </h1>
      <p className="mt-1 text-sm text-[#6B7280]">
        Everything you need to know to review and approve your campaign.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FBF2FF] text-[#D900FF]">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-sm font-bold text-[#111827]">
            1. Approve or Leave Pending
          </h2>
          <p className="mt-1.5 text-xs text-[#6B7280] leading-relaxed">
            Open any post to preview the artwork and caption. Click{" "}
            <strong>Approve Post</strong> when ready, or simply leave it
            pending if you need more time.
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FBF2FF] text-[#D900FF]">
            <MessageSquare className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-sm font-bold text-[#111827]">
            2. Slide-Specific Feedback
          </h2>
          <p className="mt-1.5 text-xs text-[#6B7280] leading-relaxed">
            For multi-slide carousels, swipe through slides, select the exact
            slide number in the comment box, or click{" "}
            <strong>Request changes</strong> with a note.
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FBF2FF] text-[#D900FF]">
            <Layers className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-sm font-bold text-[#111827]">
            3. Versioned Revisions
          </h2>
          <p className="mt-1.5 text-xs text-[#6B7280] leading-relaxed">
            When the Codezela team uploads a revised version (e.g. Version 2),
            reopen this same link to review and approve the updated version.
          </p>
        </div>
      </div>
    </ClientShell>
  );
}

export default function ClientHelpPage() {
  return (
    <Suspense fallback={null}>
      <ClientHelpInner />
    </Suspense>
  );
}
