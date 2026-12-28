"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Copy, ExternalLink, RefreshCw, ShieldAlert } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { usePortal } from "@/context/PortalContext";

interface ReviewLinkModalProps {
  open: boolean;
  onClose: () => void;
  campaignId: string;
  campaignName: string;
}

export function ReviewLinkModal({
  open,
  onClose,
  campaignId,
  campaignName,
}: ReviewLinkModalProps) {
  const {
    reviewLinks,
    createOrGetReviewLink,
    revokeReviewLink,
    regenerateReviewLink,
  } = usePortal();
  const [copied, setCopied] = useState(false);

  const activeLink = reviewLinks.find(
    (l) => l.campaignId === campaignId && !l.isRevoked
  );
  const revokedCount = reviewLinks.filter(
    (l) => l.campaignId === campaignId && l.isRevoked
  ).length;

  const origin =
    typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
  const fullUrl = activeLink ? `${origin}/review/${activeLink.token}` : "";

  const handleCopy = async () => {
    if (!fullUrl) return;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Private Client Review Link"
      subtitle={`Share a no-login review link for ${campaignName}.`}
    >
      <div className="space-y-4">
        {activeLink ? (
          <>
            <div className="flex items-center justify-between rounded-xl bg-[#F3E8FF] px-3.5 py-2 text-xs font-semibold text-[#7E22CE]">
              <span>Link Status: Active</span>
              <span>
                Created{" "}
                {new Date(activeLink.createdAt).toLocaleDateString()}
              </span>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-[#F7F7F9] p-2">
              <input
                type="text"
                readOnly
                value={fullUrl}
                aria-label="Private review link URL"
                className="flex-1 bg-transparent px-2 text-xs text-[#111827] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#111827] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1F2937] transition"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F0F0F4]">
              <Link
                href={`/review/${activeLink.token}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B800DB] hover:underline"
              >
                Open Client View
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => regenerateReviewLink(campaignId)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] px-3.5 py-1.5 text-xs font-medium text-[#374151] hover:bg-[#F9FAFB]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Regenerate
                </button>
                <button
                  type="button"
                  onClick={() => revokeReviewLink(activeLink.id)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-1.5 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]"
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Revoke Link
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="rounded-xl border border-dashed border-[#D1D5DB] bg-[#F9FAFB] p-5 text-center">
            <p className="text-sm font-semibold text-[#111827]">
              No active review link
            </p>
            <p className="mt-1 text-xs text-[#6B7280]">
              {revokedCount > 0
                ? "Previous link was revoked. Generate a new secure link to share with the client."
                : "Generate a private link so your client can review without creating an account."}
            </p>
            <button
              type="button"
              onClick={() => createOrGetReviewLink(campaignId)}
              className="mt-4 rounded-full bg-[#D900FF] px-5 py-2 text-xs font-semibold text-white hover:bg-[#BF00E0] transition"
            >
              Generate Private Link
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
