"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Plus,
  Users,
} from "lucide-react";
import { AdminShell } from "@/components/shells/AdminShell";
import { KpiCard } from "@/components/ui/KpiCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { AddClientModal } from "@/components/modals/AddClientModal";
import { usePortal } from "@/context/PortalContext";

export default function AdminDashboardPage() {
  const { clients, campaigns, contentItems } = usePortal();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [addClientOpen, setAddClientOpen] = useState(false);

  const itemsNeedAttention = contentItems.filter(
    (i) =>
      i.currentStatus === "Changes requested" ||
      i.currentStatus === "Awaiting review"
  ).length;
  const itemsApproved = contentItems.filter(
    (i) => i.currentStatus === "Approved"
  ).length;

  const featuredCampaign = campaigns[0];
  const featuredClient = clients.find(
    (c) => c.id === featuredCampaign?.clientId
  );
  const featuredItems = contentItems.filter(
    (i) => i.campaignId === featuredCampaign?.id
  );
  const featuredApproved = featuredItems.filter(
    (i) => i.currentStatus === "Approved"
  ).length;
  const featuredProgress =
    featuredItems.length > 0
      ? Math.round((featuredApproved / featuredItems.length) * 100)
      : 0;

  const campaignRows = useMemo(() => {
    return campaigns
      .filter((c) => c.status === "Active")
      .map((campaign) => {
        const client = clients.find((cl) => cl.id === campaign.clientId);
        const items = contentItems.filter((i) => i.campaignId === campaign.id);
        return {
          campaign,
          client,
          total: items.length,
          draft: items.filter((i) => i.currentStatus === "Draft").length,
          awaiting: items.filter((i) => i.currentStatus === "Awaiting review")
            .length,
          changes: items.filter((i) => i.currentStatus === "Changes requested")
            .length,
          approved: items.filter((i) => i.currentStatus === "Approved").length,
        };
      })
      .filter((row) => {
        const q = searchQuery.trim().toLowerCase();
        const matchesQuery =
          !q ||
          row.client?.name.toLowerCase().includes(q) ||
          row.campaign.name.toLowerCase().includes(q);
        const matchesStatus =
          statusFilter === "All" ||
          (statusFilter === "Attention" &&
            (row.changes > 0 || row.awaiting > 0)) ||
          (statusFilter === "Approved" && row.approved > 0);
        return matchesQuery && matchesStatus;
      });
  }, [campaigns, clients, contentItems, searchQuery, statusFilter]);

  const upcomingItems = contentItems.slice(0, 3);
  const recentActivity = contentItems
    .filter((i) => i.currentStatus !== "Draft")
    .slice(0, 2);

  return (
    <AdminShell searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#111827]">
            Dashboard
          </h1>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            Manage your clients and content campaigns in one place.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddClientOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-[#D900FF] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#BF00E0] transition"
        >
          <Plus className="h-4 w-4" />
          Add Client
        </button>
      </div>

      {/* 3 Dark KPI Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard
          value={clients.length}
          label="Total Clients"
          icon={<Users className="h-4 w-4" />}
        />
        <KpiCard
          value={itemsNeedAttention}
          label="Item Need Attention"
          tone="danger"
          icon={<AlertCircle className="h-4 w-4" />}
        />
        <KpiCard
          value={itemsApproved}
          label="Items Approved"
          icon={<CheckCircle2 className="h-4 w-4" />}
        />
      </div>

      {/* Featured Campaign + Upcoming Schedule */}
      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {featuredCampaign && featuredClient && (
          <div className="lg:col-span-8 relative overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white p-6 flex flex-col justify-between min-h-[210px]">
            {/* Right-side faded artwork accent */}
            <div
              className="pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-30 bg-cover bg-center"
              style={{
                backgroundImage: `url("${featuredCampaign.bannerUrl}")`,
                maskImage:
                  "linear-gradient(to left, rgba(0,0,0,1), rgba(0,0,0,0))",
                WebkitMaskImage:
                  "linear-gradient(to left, rgba(0,0,0,1), rgba(0,0,0,0))",
              }}
            />

            <div className="relative z-10 max-w-md">
              <div className="flex items-center gap-2.5">
                <span className="text-sm font-bold text-[#111827]">
                  {featuredClient.name}
                </span>
                <span className="rounded-full bg-[#F3E8FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#9333EA]">
                  Active campaign
                </span>
              </div>
              <h2 className="mt-2 text-xl sm:text-2xl font-bold text-[#111827]">
                {featuredCampaign.name}
              </h2>
              <p className="mt-1 text-xs text-[#6B7280]">
                Review due {featuredCampaign.reviewDueDate}
                <br />
                Managed by {featuredCampaign.managerName}
              </p>
            </div>

            <div className="relative z-10 mt-5 max-w-sm">
              <div className="flex items-center justify-between text-xs font-medium text-[#111827]">
                <span>Approval Progress</span>
                <span className="text-[#6B7280]">
                  {featuredApproved}/{featuredItems.length} Post
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#E5E7EB]">
                <div
                  className="h-full rounded-full bg-[#D900FF] transition-all"
                  style={{ width: `${featuredProgress}%` }}
                />
              </div>
              <Link
                href={`/admin/clients/${featuredClient.id}`}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#B800DB] hover:underline"
              >
                Open Client Workspace
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}

        {/* Upcoming Schedule */}
        <div className="lg:col-span-4 rounded-2xl border border-[#E5E7EB] bg-white p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#111827]">
                  Upcoming Schedule
                </h3>
                <p className="text-xs text-[#6B7280]">Your next 7 days</p>
              </div>
              <Link
                href="/admin/calendar"
                className="text-xs font-semibold text-[#B800DB] hover:underline"
              >
                View Calendar
              </Link>
            </div>

            <div className="mt-4 space-y-3">
              {upcomingItems.map((item) => {
                const camp = campaigns.find((c) => c.id === item.campaignId);
                const cl = clients.find((c) => c.id === camp?.clientId);
                return (
                  <Link
                    key={item.id}
                    href={`/admin/content/${item.id}`}
                    className="flex items-start justify-between gap-3 rounded-xl p-2 hover:bg-[#F7F7F9] transition"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FBF2FF] text-[#D900FF]">
                        <Clock className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#111827]">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-[#6B7280]">
                          {item.channel} • {item.plannedTimeLabel}
                        </p>
                        <p className="text-[10px] font-semibold text-[#DC2626]">
                          Due: {item.plannedDateLabel}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-[11px] font-semibold text-[#111827]">
                      {cl?.name}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Client Campaigns Table */}
      <section className="mt-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-[#111827]">
              Client Campaigns
            </h2>
            <Link
              href="/admin/clients"
              className="text-xs font-semibold text-[#B800DB] hover:underline"
            >
              View All
            </Link>
          </div>

          <div className="flex items-center gap-2">
            {(["All", "Attention", "Approved"] as const).map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setStatusFilter(filter)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  statusFilter === filter
                    ? "bg-[#111827] text-white"
                    : "bg-[#F7F7F9] text-[#6B7280] hover:text-[#111827]"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 overflow-x-auto rounded-2xl border border-[#E5E7EB]">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-[#E5E7EB] bg-[#FAFAFC] text-xs font-semibold text-[#111827]">
              <tr>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Campaign</th>
                <th className="px-4 py-3 text-center">Total Content</th>
                <th className="px-4 py-3 text-center">Draft</th>
                <th className="px-4 py-3 text-center">Awaiting Review</th>
                <th className="px-4 py-3 text-center">Changes Requested</th>
                <th className="px-4 py-3 text-center">Approved</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F0F4] text-xs text-[#4B5563]">
              {campaignRows.map((row) => (
                <tr key={row.campaign.id} className="hover:bg-[#FAFAFC]">
                  <td className="px-4 py-3.5 font-semibold text-[#111827]">
                    {row.client?.name}
                  </td>
                  <td className="px-4 py-3.5">{row.campaign.name}</td>
                  <td className="px-4 py-3.5 text-center tabular-nums">
                    {row.total}
                  </td>
                  <td className="px-4 py-3.5 text-center tabular-nums">
                    {row.draft}
                  </td>
                  <td className="px-4 py-3.5 text-center tabular-nums">
                    {row.awaiting}
                  </td>
                  <td className="px-4 py-3.5 text-center tabular-nums">
                    {row.changes}
                  </td>
                  <td className="px-4 py-3.5 text-center tabular-nums">
                    {row.approved}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <Link
                      href={`/admin/clients/${row.client?.id}`}
                      className="inline-flex items-center justify-center rounded-md bg-[#D900FF] px-4 py-1.5 text-[11px] font-semibold text-white hover:bg-[#BF00E0] transition"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
              {campaignRows.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-8 text-center text-xs text-[#6B7280]"
                  >
                    No client campaigns match your current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent Activity */}
      <section className="mt-7">
        <h2 className="text-lg font-bold text-[#111827]">Recent Activity</h2>
        <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
          {recentActivity.map((item) => {
            const ver = item.versions.find(
              (v) => v.versionNumber === item.currentVersionNumber
            );
            const cover = ver?.assets[0]?.url;
            return (
              <Link
                key={item.id}
                href={`/admin/content/${item.id}`}
                className="group overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white hover:border-[#D900FF]/50 transition"
              >
                <div className="aspect-[16/8] w-full overflow-hidden bg-[#14151A]">
                  {cover && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={cover}
                      alt={item.title}
                      className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#6B7280]">
                    <span className="uppercase tracking-wider font-medium">
                      {item.channel} • {item.contentType}
                    </span>
                    <span>
                      {item.plannedDateLabel} - {item.plannedTimeLabel}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#111827] truncate">
                      {item.title}
                    </h3>
                    <StatusBadge
                      status={item.currentStatus}
                      versionNumber={item.currentVersionNumber}
                      variant="soft"
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <AddClientModal
        open={addClientOpen}
        onClose={() => setAddClientOpen(false)}
      />
    </AdminShell>
  );
}
