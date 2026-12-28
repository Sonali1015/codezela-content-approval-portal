"use client";

import React, { Suspense, useState } from "react";
import { useParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { ClientShell } from "@/components/shells/ClientShell";
import { RevokedLinkState } from "@/components/client/RevokedLinkState";
import { usePortal } from "@/context/PortalContext";

function ClientSettingsInner() {
  const params = useParams<{ token: string }>();
  const { reviewLinks, reviewerNamesByToken, setReviewerName } = usePortal();

  const link = reviewLinks.find((l) => l.token === params.token);
  const [name, setName] = useState(
    reviewerNamesByToken[params.token] ?? "Client Reviewer"
  );
  const [saved, setSaved] = useState(false);

  if (!link) return <RevokedLinkState reason="invalid" />;
  if (link.isRevoked) return <RevokedLinkState reason="revoked" />;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setReviewerName(params.token, name.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <ClientShell token={params.token}>
      <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#111827]">
        Reviewer Settings
      </h1>
      <p className="mt-0.5 text-sm text-[#6B7280]">
        Update the name attached to your comments and approvals.
      </p>

      <form
        onSubmit={handleSave}
        className="mt-6 max-w-md rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4"
      >
        {saved && (
          <div className="flex items-center gap-2 rounded-xl bg-[#F3E8FF] px-3.5 py-2 text-xs font-semibold text-[#7E22CE]">
            <CheckCircle2 className="h-4 w-4" />
            Reviewer name updated.
          </div>
        )}
        <div>
          <label className="block text-xs font-bold text-[#111827]">
            Reviewer Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#E5E7EB] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
          />
        </div>
        <button
          type="submit"
          className="rounded-full bg-[#D900FF] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#BF00E0] transition"
        >
          Save Name
        </button>
      </form>
    </ClientShell>
  );
}

export default function ClientSettingsPage() {
  return (
    <Suspense fallback={null}>
      <ClientSettingsInner />
    </Suspense>
  );
}
