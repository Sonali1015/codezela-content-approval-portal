"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, FolderKanban, Plus } from "lucide-react";
import { AdminShell } from "@/components/shells/AdminShell";
import { AddClientModal } from "@/components/modals/AddClientModal";
import { usePortal } from "@/context/PortalContext";

export default function AdminClientsPage() {
  const { clients, campaigns, contentItems } = usePortal();
  const [searchQuery, setSearchQuery] = useState("");
  const [addOpen, setAddOpen] = useState(false);

  const filtered = clients.filter((c) => {
    const q = searchQuery.trim().toLowerCase();
    return (
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.industry.toLowerCase().includes(q) ||
      c.contactName.toLowerCase().includes(q)
    );
  });

  return (
    <AdminShell searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#111827]">
            Clients
          </h1>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            Select a client workspace to manage monthly campaigns, content, and
            private review links.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-[#D900FF] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#BF00E0] transition"
        >
          <Plus className="h-4 w-4" />
          Add Client
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((client) => {
          const clientCampaigns = campaigns.filter(
            (c) => c.clientId === client.id
          );
          const campIds = new Set(clientCampaigns.map((c) => c.id));
          const items = contentItems.filter((i) => campIds.has(i.campaignId));
          const approved = items.filter(
            (i) => i.currentStatus === "Approved"
          ).length;
          const attention = items.filter(
            (i) => i.currentStatus === "Changes requested"
          ).length;

          return (
            <Link
              key={client.id}
              href={`/admin/clients/${client.id}`}
              className="group rounded-2xl border border-[#E5E7EB] bg-white p-5 hover:border-[#D900FF]/60 hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#14151A] text-sm font-bold text-white">
                    {client.name.slice(0, 2).toUpperCase()}
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F3E8FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#9333EA]">
                    <FolderKanban className="h-3 w-3" />
                    {clientCampaigns.length} Campaigns
                  </span>
                </div>

                <h2 className="mt-4 text-base font-bold text-[#111827] group-hover:text-[#B800DB] transition">
                  {client.name}
                </h2>
                <p className="text-xs text-[#6B7280]">{client.industry}</p>
                <p className="mt-2 text-xs text-[#4B5563]">
                  Contact: {client.contactName} ({client.contactEmail})
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-[#F0F0F4] flex items-center justify-between text-xs">
                <div className="flex items-center gap-3 text-[#6B7280]">
                  <span>{items.length} posts</span>
                  <span className="text-emerald-700 font-medium">
                    {approved} approved
                  </span>
                  {attention > 0 && (
                    <span className="text-[#DC2626] font-semibold">
                      {attention} attention
                    </span>
                  )}
                </div>
                <ArrowRight className="h-4 w-4 text-[#B800DB] group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="mt-10 rounded-2xl border border-dashed border-[#D1D5DB] p-10 text-center">
          <p className="text-sm font-semibold text-[#111827]">
            No clients found
          </p>
          <p className="mt-1 text-xs text-[#6B7280]">
            Try a different search or add a new client workspace.
          </p>
        </div>
      )}

      <AddClientModal open={addOpen} onClose={() => setAddOpen(false)} />
    </AdminShell>
  );
}
