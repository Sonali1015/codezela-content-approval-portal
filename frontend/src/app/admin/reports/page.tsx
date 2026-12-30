"use client";

import React, { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { AdminShell } from "@/components/shells/AdminShell";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { usePortal } from "@/context/PortalContext";
import { getApiBaseUrl } from "@/lib/api";

export default function AdminReportsPage() {
  const { clients, campaigns, contentItems } = usePortal();
  const [selectedClientId, setSelectedClientId] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const reportRows = useMemo(() => {
    return contentItems
      .map((item) => {
        const camp = campaigns.find((c) => c.id === item.campaignId);
        const client = clients.find((cl) => cl.id === camp?.clientId);
        const currentVer = item.versions.find(
          (v) => v.versionNumber === item.currentVersionNumber
        );
        return {
          item,
          camp,
          client,
          reviewer: currentVer?.decision?.reviewerName ?? "—",
          decisionDate: currentVer?.decision?.createdAt
            ? new Date(currentVer.decision.createdAt).toLocaleDateString()
            : "Pending",
        };
      })
      .filter((row) => {
        if (
          selectedClientId !== "all" &&
          row.client?.id !== selectedClientId
        ) {
          return false;
        }
        const q = searchQuery.trim().toLowerCase();
        if (
          q &&
          !row.item.title.toLowerCase().includes(q) &&
          !row.client?.name.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      });
  }, [clients, campaigns, contentItems, selectedClientId, searchQuery]);

  const handleDownloadCsv = async () => {
    try {
      const params = new URLSearchParams();
      if (selectedClientId !== "all") {
        params.set("clientId", selectedClientId);
      }
      const qs = params.toString();
      const res = await fetch(
        `${getApiBaseUrl()}/api/admin/reports/export.csv${qs ? `?${qs}` : ""}`,
        { credentials: "include" }
      );
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "codezela-approval-report.csv";
        a.click();
        URL.revokeObjectURL(url);
        return;
      }
    } catch {
      // fall back to local CSV generation if backend is unreachable
    }

    const headers = [
      "Client",
      "Campaign",
      "Content Title",
      "Channel",
      "Format",
      "Planned Publication",
      "Current Version",
      "Status",
      "Reviewer",
      "Decision Date",
    ];
    const lines = reportRows.map((r) => [
      r.client?.name ?? "",
      r.camp?.name ?? "",
      r.item.title,
      r.item.channel,
      r.item.contentType,
      `${r.item.plannedDateLabel} ${r.item.plannedTimeLabel}`,
      `v${r.item.currentVersionNumber}`,
      r.item.currentStatus,
      r.reviewer,
      r.decisionDate,
    ]);

    const csvContent = [headers, ...lines]
      .map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "codezela-approval-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminShell searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#111827]">
            Approval Reports
          </h1>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            Audit versioned client approvals and export a CSV report for
            publishing handoff.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedClientId}
            onChange={(e) => setSelectedClientId(e.target.value)}
            aria-label="Filter by client"
            className="rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
          >
            <option value="all">All Clients</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-2 rounded-full bg-[#D900FF] px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#BF00E0] transition"
          >
            <Download className="h-4 w-4" />
            Export CSV Report
          </button>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-[#E5E7EB]">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="border-b border-[#E5E7EB] bg-[#FAFAFC] text-xs font-semibold text-[#111827]">
            <tr>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Campaign</th>
              <th className="px-4 py-3">Content Title</th>
              <th className="px-4 py-3">Channel</th>
              <th className="px-4 py-3">Version</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Reviewer</th>
              <th className="px-4 py-3">Decision Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0F0F4] text-xs text-[#4B5563]">
            {reportRows.map((row) => (
              <tr key={row.item.id} className="hover:bg-[#FAFAFC]">
                <td className="px-4 py-3.5 font-semibold text-[#111827]">
                  {row.client?.name}
                </td>
                <td className="px-4 py-3.5">{row.camp?.name}</td>
                <td className="px-4 py-3.5 font-medium text-[#111827]">
                  {row.item.title}
                </td>
                <td className="px-4 py-3.5">{row.item.channel}</td>
                <td className="px-4 py-3.5 tabular-nums">
                  v{row.item.currentVersionNumber}
                </td>
                <td className="px-4 py-3.5">
                  <StatusBadge
                    status={row.item.currentStatus}
                    versionNumber={row.item.currentVersionNumber}
                  />
                </td>
                <td className="px-4 py-3.5">{row.reviewer}</td>
                <td className="px-4 py-3.5">{row.decisionDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
