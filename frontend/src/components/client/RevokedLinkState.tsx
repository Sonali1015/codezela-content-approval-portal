import React from "react";
import Link from "next/link";
import { ShieldOff } from "lucide-react";
import { CodezelaLogo } from "@/components/ui/CodezelaLogo";

export function RevokedLinkState({
  reason = "revoked",
}: {
  reason?: "revoked" | "invalid";
}) {
  return (
    <div className="portal-auth-bg min-h-screen w-full flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-8">
        <CodezelaLogo />
      </div>
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FEF2F2] text-[#DC2626]">
          <ShieldOff className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-[#111827]">
          {reason === "revoked"
            ? "This review link has been revoked"
            : "Review link not found"}
        </h1>
        <p className="mt-2 text-sm text-[#6B7280] leading-relaxed">
          {reason === "revoked"
            ? "Your Codezela team has deactivated this private campaign link. Please request a fresh review link from your account manager."
            : "The campaign link you opened is invalid or has expired. Double-check the URL or contact your Codezela team."}
        </p>
        <div className="mt-6 flex flex-col gap-2.5">
          <Link
            href="/review/baurs-jan-2027"
            className="rounded-full bg-[#D900FF] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#BF00E0] transition"
          >
            Open Active Demo Campaign
          </Link>
          <Link
            href="/admin/login"
            className="rounded-full border border-[#E5E7EB] px-5 py-2.5 text-sm font-medium text-[#374151] hover:bg-[#F9FAFB]"
          >
            Team Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
