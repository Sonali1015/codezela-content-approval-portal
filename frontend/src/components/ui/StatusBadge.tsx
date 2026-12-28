import React from "react";
import { ContentStatus } from "@/types/portal";

interface StatusBadgeProps {
  status: ContentStatus;
  versionNumber?: number;
  variant?: "default" | "soft";
}

export function StatusBadge({
  status,
  versionNumber,
  variant = "default",
}: StatusBadgeProps) {
  if (status === "Approved") {
    const label =
      versionNumber && versionNumber > 1
        ? `Approved v${versionNumber}`
        : "Approved";
    return (
      <span className="inline-flex items-center rounded-md bg-[#F3E8FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#A855F7]">
        {label}
      </span>
    );
  }

  if (status === "Awaiting review") {
    if (variant === "soft") {
      return (
        <span className="inline-flex items-center rounded-md bg-[#F3E8FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#9333EA]">
          Awaiting review
        </span>
      );
    }
    return (
      <span className="inline-flex items-center rounded-md bg-[#EE8484] px-2.5 py-0.5 text-[11px] font-semibold text-white">
        Awaiting review
      </span>
    );
  }

  if (status === "Changes requested") {
    return (
      <span className="inline-flex items-center rounded-md border border-[#F59E0B]/40 bg-[#FFFBEB] px-2.5 py-0.5 text-[11px] font-semibold text-[#B45309]">
        Changes requested
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-md bg-[#F3F4F6] px-2.5 py-0.5 text-[11px] font-semibold text-[#4B5563]">
      Draft
    </span>
  );
}
