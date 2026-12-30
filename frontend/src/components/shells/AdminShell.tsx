"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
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
  const router = useRouter();
  const { teamUser, isAdminSignedIn, authChecked } = usePortal();

  useEffect(() => {
    if (authChecked && !isAdminSignedIn) {
      router.replace("/admin/login");
    }
  }, [authChecked, isAdminSignedIn, router]);

  if (!authChecked || !isAdminSignedIn) {
    return (
      <div className="portal-shell-bg min-h-screen w-full flex items-center justify-center p-6">
        <div className="rounded-2xl bg-white/10 px-6 py-4 text-sm font-medium text-white backdrop-blur">
          Verifying admin session...
        </div>
      </div>
    );
  }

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
