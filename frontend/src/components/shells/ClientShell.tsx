"use client";

import React, { useEffect } from "react";
import { CalendarDays, HelpCircle, LayoutGrid } from "lucide-react";
import { PortalShell, NavItem } from "@/components/ui/PortalShell";
import { usePortal } from "@/context/PortalContext";

interface ClientShellProps {
  token: string;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  children: React.ReactNode;
}

export function ClientShell({
  token,
  searchQuery,
  onSearchChange,
  children,
}: ClientShellProps) {
  const { reviewerNamesByToken, loadReviewWorkspace } = usePortal();

  useEffect(() => {
    if (token) {
      void loadReviewWorkspace(token);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);
  const reviewerName = reviewerNamesByToken[token] || "Client Reviewer";
  const initials = reviewerName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? "")
    .join("");

  const navItems: NavItem[] = [
    {
      label: "Overview",
      href: `/review/${token}/dashboard`,
      icon: <LayoutGrid className="h-4 w-4" />,
      matchPrefix: `/review/${token}/dashboard`,
    },
    {
      label: "Campaign",
      href: `/review/${token}/campaign`,
      icon: <CalendarDays className="h-4 w-4" />,
    },
    {
      label: "Help",
      href: `/review/${token}/help`,
      icon: <HelpCircle className="h-4 w-4" />,
    },
  ];

  return (
    <PortalShell
      navItems={navItems}
      settingsHref={`/review/${token}/settings`}
      userName={reviewerName}
      userInitials={initials || "CR"}
      userRole="Reviewer"
      searchQuery={searchQuery}
      onSearchChange={onSearchChange}
      searchPlaceholder="Search Contents..."
    >
      {children}
    </PortalShell>
  );
}
