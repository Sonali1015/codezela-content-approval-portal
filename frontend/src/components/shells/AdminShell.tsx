"use client";

import React from "react";
import {
  Calendar,
  FileText,
  LayoutGrid,
  MessageSquare,
  Users,
} from "lucide-react";
import { PortalShell, NavItem } from "@/components/ui/PortalShell";
import { usePortal } from "@/context/PortalContext";

const ADMIN_NAV: NavItem[] = [
  {
    label: "Overview",
    href: "/admin/dashboard",
    icon: <LayoutGrid className="h-4 w-4" />,
  },
  {
    label: "Clients",
    href: "/admin/clients",
    icon: <Users className="h-4 w-4" />,
    matchPrefix: "/admin/clients",
  },
  {
    label: "Calendar",
    href: "/admin/calendar",
    icon: <Calendar className="h-4 w-4" />,
  },
  {
    label: "Feedback",
    href: "/admin/feedback",
    icon: <MessageSquare className="h-4 w-4" />,
  },
  {
    label: "Reports",
    href: "/admin/reports",
    icon: <FileText className="h-4 w-4" />,
  },
];

interface AdminShellProps {
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  children: React.ReactNode;
}

export function AdminShell({
  searchQuery,
  onSearchChange,
  children,
}: AdminShellProps) {
  const { teamUser } = usePortal();

  return (
    <PortalShell
      navItems={ADMIN_NAV}
      settingsHref="/admin/settings"
      userName={teamUser.name}
      userInitials={teamUser.initials}
      userRole={teamUser.role}
      searchQuery={searchQuery}
      onSearchChange={onSearchChange}
      searchPlaceholder="Search Contents, Clients..."
    >
      {children}
    </PortalShell>
  );
}
