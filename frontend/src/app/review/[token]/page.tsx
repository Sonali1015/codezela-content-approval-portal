"use client";

import React, { Suspense, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { CodezelaLogo } from "@/components/ui/CodezelaLogo";
import { RevokedLinkState } from "@/components/client/RevokedLinkState";
import { usePortal } from "@/context/PortalContext";

function ClientGateInner() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const {
    reviewLinks,
    campaigns,
    clients,
    reviewerNamesByToken,
    setReviewerName,
  } = usePortal();

  const link = reviewLinks.find((l) => l.token === params.token);
  const campaign = campaigns.find((c) => c.id === link?.campaignId);
  const client = clients.find((cl) => cl.id === campaign?.clientId);

  const [name, setName] = useState(
    reviewerNamesByToken[params.token] ?? ""
  );
  const [error, setError] = useState("");

  if (!link) {
    return <RevokedLinkState reason="invalid" />;
  }
  if (link.isRevoked) {
    return <RevokedLinkState reason="revoked" />;
  }

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter your name so our team knows who reviewed.");
      return;
    }
    setReviewerName(params.token, name.trim());
    router.push(`/review/${params.token}/dashboard`);
  };

  return (
    <div className="portal-auth-bg min-h-screen w-full flex flex-col lg:flex-row items-center justify-between px-6 py-10 lg:px-14 lg:py-10 gap-10">
      {/* Left Hero Column */}
      <div className="flex flex-col justify-between w-full lg:w-[46%] lg:min-h-[82vh]">
        <div>
          <CodezelaLogo />
        </div>

        <div className="my-10 lg:my-0">
          <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight text-white leading-[1.08]">
            Less chasing.
            <br />
            More <span className="text-[#D900FF]">creating.</span>
          </h1>
          <p className="mt-5 max-w-md text-sm sm:text-base text-[#D1C4DF] leading-relaxed">
            Beautifully simple content reviews, precise feedback and confident
            client approvals - all in one shared space.
          </p>
        </div>

        <div className="hidden lg:block text-xs text-white/40">
          Private Client Review • No account required
        </div>
      </div>

      {/* Right Name Gate Card */}
      <div className="w-full max-w-[500px] rounded-3xl bg-white p-8 sm:p-10 shadow-2xl">
        <p className="text-xs font-bold uppercase tracking-wider text-[#C800F5]">
          {client?.name ?? "Client Workspace"}
        </p>
        <h2 className="mt-2 text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#111827]">
          You&apos;re invited to review
        </h2>
        <p className="mt-1 text-sm text-[#6B7280]">
          {campaign?.name ?? "Social Media Campaign"}
        </p>

        <form
          onSubmit={handleContinue}
          className="mt-7 rounded-2xl border border-[#E5E7EB] p-6"
        >
          <h3 className="text-base font-bold text-[#111827]">
            First, tell us your name
          </h3>
          <p className="mt-1 text-xs text-[#6B7280] leading-relaxed">
            This helps your Codezela team know who left feedback and approvals.
          </p>

          {error && (
            <div className="mt-3 rounded-xl bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#B91C1C]">
              {error}
            </div>
          )}

          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Sonali Jayakodi"
            aria-label="Your name"
            className="mt-4 w-full rounded-full border border-[#E5E7EB] bg-white px-4 py-3 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
          />

          <button
            type="submit"
            className="mt-4 w-full rounded-full bg-[#D900FF] py-3 text-sm font-semibold text-white shadow-md hover:bg-[#BF00E0] transition"
          >
            Continue to campaign
          </button>
        </form>
      </div>
    </div>
  );
}

export default function ClientGatePage() {
  return (
    <Suspense fallback={null}>
      <ClientGateInner />
    </Suspense>
  );
}
