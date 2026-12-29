"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, LogOut, RotateCcw, ShieldOff } from "lucide-react";
import { AdminShell } from "@/components/shells/AdminShell";
import { usePortal } from "@/context/PortalContext";

export default function AdminSettingsPage() {
  const router = useRouter();
  const { teamUser, signOutAdmin, resetDemoData } = usePortal();
  const [resetDone, setResetDone] = useState(false);

  const handleSignOut = () => {
    signOutAdmin();
    router.push("/admin/login");
  };

  const handleReset = () => {
    resetDemoData();
    setResetDone(true);
    setTimeout(() => setResetDone(false), 2500);
  };

  return (
    <AdminShell>
      <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#111827]">
        Settings
      </h1>
      <p className="mt-0.5 text-sm text-[#6B7280]">
        Manage your internal team profile, timezone preferences, and session.
      </p>

      <div className="mt-6 max-w-2xl space-y-5">
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
          <h2 className="text-base font-bold text-[#111827]">
            Team Profile
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
            <div>
              <p className="text-xs text-[#6B7280]">Full Name</p>
              <p className="mt-1 font-semibold text-[#111827]">
                {teamUser.name}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6B7280]">Role</p>
              <p className="mt-1 font-semibold text-[#111827]">
                {teamUser.role}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6B7280]">Email</p>
              <p className="mt-1 font-semibold text-[#111827]">
                {teamUser.email}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6B7280]">Default Timezone</p>
              <p className="mt-1 font-semibold text-[#111827]">
                Asia/Colombo (UTC+05:30)
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-[#111827]">
              Demo Workspace Data
            </h2>
            <p className="mt-0.5 text-xs text-[#6B7280]">
              Reset all campaigns, versions, and approvals back to the January
              2027 Baurs Travels seed data.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] px-4 py-2 text-xs font-semibold text-[#111827] hover:bg-[#F7F7F9]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {resetDone ? "Demo Data Reset!" : "Reset Demo Data"}
          </button>
        </div>

        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-[#111827]">
              Demo Preview Links
            </h2>
            <p className="mt-0.5 text-xs text-[#6B7280]">
              Quickly test the external client review portal and revoked link
              states.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/review/baurs-jan-2027"
              className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] px-4 py-2 text-xs font-semibold text-[#111827] hover:bg-[#F7F7F9] transition"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#D900FF]" />
              Client Review Link (Baurs Travels)
            </Link>
            <Link
              href="/review/revoked-demo"
              className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] px-4 py-2 text-xs font-semibold text-[#4B5563] hover:bg-[#F7F7F9] transition"
            >
              <ShieldOff className="h-3.5 w-3.5 text-[#DC2626]" />
              Revoked Link State
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-[#111827]">Session</h2>
            <p className="mt-0.5 text-xs text-[#6B7280]">
              Sign out of the Codezela Admin Portal on this browser.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 rounded-full bg-[#111827] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1F2937]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>
    </AdminShell>
  );
}
