"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
} from "lucide-react";
import { AdminShell } from "@/components/shells/AdminShell";
import { ChannelIcon } from "@/components/ui/ChannelBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { usePortal } from "@/context/PortalContext";
import { SocialChannel } from "@/types/portal";

const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// January 2027 starts on Friday (index 5) and has 31 days
const JAN_2027_CELLS: { day: number; inMonth: boolean }[] = [
  { day: 27, inMonth: false },
  { day: 28, inMonth: false },
  { day: 29, inMonth: false },
  { day: 30, inMonth: false },
  { day: 31, inMonth: false },
  { day: 1, inMonth: true },
  { day: 2, inMonth: true },
  ...Array.from({ length: 29 }, (_, idx) => ({
    day: idx + 3,
    inMonth: true,
  })),
];

export default function AdminCalendarPage() {
  const { clients, campaigns, contentItems } = usePortal();
  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar");
  const [selectedClientId, setSelectedClientId] = useState<string>(
    clients[0]?.id ?? "all"
  );
  const [channelFilter, setChannelFilter] = useState<"All" | SocialChannel>(
    "All"
  );
  const [searchQuery, setSearchQuery] = useState("");

  const selectedClient = clients.find((c) => c.id === selectedClientId);

  const filteredItems = useMemo(() => {
    const clientCampIds = new Set(
      campaigns
        .filter((c) =>
          selectedClientId === "all" ? true : c.clientId === selectedClientId
        )
        .map((c) => c.id)
    );
    return contentItems.filter((item) => {
      if (!clientCampIds.has(item.campaignId)) return false;
      if (channelFilter !== "All" && item.channel !== channelFilter)
        return false;
      const q = searchQuery.trim().toLowerCase();
      if (q && !item.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [campaigns, contentItems, selectedClientId, channelFilter, searchQuery]);

  const getChipStyle = (channel: SocialChannel) => {
    if (channel === "Instagram") return "bg-[#FBEAFE] text-[#111827]";
    if (channel === "LinkedIn") return "bg-[#E0E7FF] text-[#111827]";
    return "bg-[#F3F4F6] text-[#111827]";
  };

  return (
    <AdminShell searchQuery={searchQuery} onSearchChange={setSearchQuery}>
      <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#111827]">
        Campaign Calendar
      </h1>

      {/* Subheader */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/dashboard"
            aria-label="Back to dashboard"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E7EB] text-[#6B7280] hover:bg-[#F7F7F9]"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <p className="text-xs text-[#6B7280]">
              Plan and manage your monthly content for{" "}
              {selectedClient?.name ?? "all clients"}
            </p>
            <p className="text-base font-bold text-[#111827]">Calendar</p>
          </div>
        </div>

        <Link
          href="/admin/content/new"
          className="inline-flex items-center gap-2 rounded-full bg-[#D900FF] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#BF00E0] transition"
        >
          <Plus className="h-4 w-4" />
          Create content
        </Link>
      </div>

      {/* Controls Bar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        {/* Calendar / List Toggle */}
        <div className="inline-flex rounded-full bg-[#111827] p-0.5">
          <button
            type="button"
            onClick={() => setViewMode("calendar")}
            className={`rounded-full px-5 py-2 text-xs font-semibold transition ${
              viewMode === "calendar"
                ? "bg-[#D900FF] text-white"
                : "text-white/80 hover:text-white"
            }`}
          >
            Calendar
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`rounded-full px-5 py-2 text-xs font-semibold transition ${
              viewMode === "list"
                ? "bg-[#D900FF] text-white"
                : "text-white/80 hover:text-white"
            }`}
          >
            List
          </button>
        </div>

        {/* Client & Month Selectors */}
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedClientId}
            onChange={(e) => setSelectedClientId(e.target.value)}
            aria-label="Select client"
            className="rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
          >
            <option value="all">All Clients</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <div className="inline-flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#111827]">
            <CalendarIcon className="h-3.5 w-3.5 text-[#6B7280]" />
            January 2027
          </div>
        </div>
      </div>

      {/* Calendar or List Container */}
      <div className="mt-5 rounded-2xl border border-[#E5E7EB] bg-white overflow-hidden">
        {/* Month Header & Channel Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              aria-label="Previous month"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E7EB] text-[#6B7280] hover:bg-[#F7F7F9]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next month"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E7EB] text-[#6B7280] hover:bg-[#F7F7F9]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <span className="ml-1 text-sm font-bold text-[#111827]">
              January 2027
            </span>
          </div>

          <div className="inline-flex items-center gap-1 rounded-full bg-[#F7F7F9] p-1">
            {(["All", "LinkedIn", "Facebook", "Instagram"] as const).map(
              (ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => setChannelFilter(ch)}
                  className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                    channelFilter === ch
                      ? "bg-white text-[#111827] shadow-xs font-semibold"
                      : "text-[#6B7280] hover:text-[#111827]"
                  }`}
                >
                  {ch}
                </button>
              )
            )}
          </div>
        </div>

        {viewMode === "calendar" ? (
          <div className="overflow-x-auto">
            <div className="min-w-[720px]">
              {/* Day Headers */}
              <div className="grid grid-cols-7 border-b border-[#E5E7EB] bg-[#FAFAFC]">
                {DAYS_OF_WEEK.map((day) => (
                  <div
                    key={day}
                    className="px-3 py-2.5 text-xs font-semibold text-[#111827]"
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* 5x7 Grid */}
              <div className="grid grid-cols-7 divide-x divide-y divide-[#F0F0F4]">
                {JAN_2027_CELLS.map((cell, idx) => {
                  const dayItems = cell.inMonth
                    ? filteredItems.filter((item) => {
                        const dt = new Date(item.plannedPublicationAt);
                        return dt.getDate() === cell.day;
                      })
                    : [];

                  return (
                    <div
                      key={`${cell.day}-${idx}`}
                      className="min-h-[112px] p-2.5 flex flex-col gap-1.5"
                    >
                      <span
                        className={`text-xs font-semibold ${
                          cell.inMonth ? "text-[#111827]" : "text-[#9CA3AF]"
                        }`}
                      >
                        {String(cell.day).padStart(2, "0")}
                      </span>

                      {dayItems.map((item) => (
                        <Link
                          key={item.id}
                          href={`/admin/content/${item.id}`}
                          className={`block rounded-lg px-2 py-1.5 text-[11px] hover:ring-1 hover:ring-[#D900FF] transition ${getChipStyle(
                            item.channel
                          )}`}
                        >
                          <div className="flex items-center gap-1 text-[10px] text-[#6B7280]">
                            <ChannelIcon
                              channel={item.channel}
                              className="h-3 w-3"
                            />
                            <span>{item.plannedTimeLabel}</span>
                          </div>
                          <p className="mt-0.5 truncate font-semibold text-[#111827]">
                            {item.title}
                          </p>
                        </Link>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-[#F0F0F4]">
            {filteredItems.length === 0 ? (
              <div className="p-10 text-center text-xs text-[#6B7280]">
                No scheduled posts match your filters for January 2027.
              </div>
            ) : (
              filteredItems.map((item) => (
                <Link
                  key={item.id}
                  href={`/admin/content/${item.id}`}
                  className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 hover:bg-[#FAFAFC] transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ChannelIcon channel={item.channel} className="h-5 w-5" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#111827] truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#6B7280]">
                        {item.channel} • {item.contentType} •{" "}
                        {item.plannedDateLabel} at {item.plannedTimeLabel}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-medium text-[#6B7280]">
                      v{item.currentVersionNumber}
                    </span>
                    <StatusBadge
                      status={item.currentStatus}
                      versionNumber={item.currentVersionNumber}
                    />
                  </div>
                </Link>
              ))
            )}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
