"use client";

import React, { Suspense, useEffect, useState } from "react";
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
    loadReviewWorkspace,
  } = usePortal();

  useEffect(() => {
    if (params.token) {
      void loadReviewWorkspace(params.token);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.token]);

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
    <div className="portal-auth-bg min-h-screen w-full flex flex-col lg:flex-row items-stretch justify-between p-4 sm:p-6 lg:p-8 gap-8 lg:gap-10">
      {/* Left Hero Column */}
      <div className="flex flex-col justify-between w-full lg:w-[48%] px-2 py-4 lg:px-6 lg:py-8">
        <div>
          <CodezelaLogo size="lg" />
        </div>

        <div className="my-10 lg:my-0">
          <h1 className="text-5xl sm:text-6xl lg:text-[72px] xl:text-[80px] font-extrabold tracking-tight text-white leading-[1.05]">
            Less chasing.
            <br />
            More <span className="text-[#D900FF]">creating.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base sm:text-lg lg:text-xl text-[#D1C4DF] leading-relaxed">
            Beautifully simple content reviews, precise feedback and confident
            client approvals - all in one shared space.
          </p>
        </div>

        <div className="hidden lg:block text-sm text-white/50">
          Private Client Review • No account required
        </div>
      </div>

      {/* Right Name Gate Card */}
      <div className="w-full lg:w-[52%] rounded-3xl bg-white p-8 sm:p-12 lg:p-16 shadow-2xl flex flex-col justify-center">
        <div className="w-full max-w-lg mx-auto">
          <p className="text-sm font-bold uppercase tracking-wider text-[#C800F5]">
            {client?.name ?? "Client Workspace"}
          </p>
          <h2 className="mt-2.5 text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111827]">
            You&apos;re invited to review
          </h2>
          <p className="mt-2 text-base text-[#6B7280]">
            {campaign?.name ?? "Social Media Campaign"}
          </p>

          <form
            onSubmit={handleContinue}
            className="mt-9 rounded-2xl border border-[#E5E7EB] p-6 sm:p-8"
          >
            <h3 className="text-lg sm:text-xl font-bold text-[#111827]">
              First, tell us your name
            </h3>
            <p className="mt-1.5 text-sm text-[#6B7280] leading-relaxed">
              This helps your Codezela team know who left feedback and approvals.
            </p>

            {error && (
              <div className="mt-4 rounded-xl bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#B91C1C]">
                {error}
              </div>
            )}

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Sonali Jayakodi"
              aria-label="Your name"
              className="mt-5 w-full rounded-full border border-[#E5E7EB] bg-white px-5 py-3.5 text-base text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
            />

            <button
              type="submit"
              className="mt-5 w-full rounded-full bg-[#D900FF] py-4 text-base font-semibold text-white shadow-md hover:bg-[#BF00E0] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D900FF] focus-visible:ring-offset-2"
            >
              Continue to campaign
            </button>
          </form>
        </div>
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
