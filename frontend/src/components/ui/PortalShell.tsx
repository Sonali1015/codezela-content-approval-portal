"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  X,
} from "lucide-react";
import { CodezelaLogo } from "./CodezelaLogo";

export interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  matchPrefix?: string;
}

interface PortalShellProps {
  navItems: NavItem[];
  settingsHref: string;
  userName: string;
  userInitials: string;
  userRole: string;
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  children: React.ReactNode;
}

const SIDEBAR_STORAGE_KEY = "portal-sidebar-collapsed";
const SIDEBAR_EVENT = "portal-sidebar-change";

function subscribeSidebar(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(SIDEBAR_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(SIDEBAR_EVENT, callback);
  };
}

function getSidebarSnapshot() {
  try {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function PortalShell({
  navItems,
  settingsHref,
  userName,
  userInitials,
  userRole,
  searchQuery,
  onSearchChange,
  searchPlaceholder = "Search Contents, Clients...",
  children,
}: PortalShellProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const sidebarCollapsed = useSyncExternalStore(
    subscribeSidebar,
    getSidebarSnapshot,
    () => false
  );

  const toggleSidebar = () => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(!sidebarCollapsed));
      window.dispatchEvent(new Event(SIDEBAR_EVENT));
    } catch {
      // ignore storage access errors
    }
  };

  const isNavActive = (item: NavItem) => {
    if (item.matchPrefix) {
      return pathname.startsWith(item.matchPrefix);
    }
    return pathname === item.href;
  };

  const renderSidebarContent = (collapsed = false, showDesktopToggle = true) => (
    <div
      className={`flex h-full flex-col justify-between py-6 ${
        collapsed ? "px-2.5 items-center" : "px-4"
      }`}
    >
      <div className={collapsed ? "w-full flex flex-col items-center" : ""}>
        <div
          className={
            collapsed
              ? "flex flex-col items-center gap-3"
              : "flex items-center justify-between gap-2 px-1"
          }
        >
          <CodezelaLogo iconOnly={collapsed} size="md" />
          {showDesktopToggle && (
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden lg:inline-flex shrink-0 rounded-lg p-1.5 text-[#E5D9F2] hover:bg-white/15 hover:text-white transition"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4.5 w-4.5" />
              ) : (
                <PanelLeftClose className="h-4.5 w-4.5" />
              )}
            </button>
          )}
        </div>

        {!collapsed && (
          <p className="mt-8 px-3 text-[11px] font-medium uppercase tracking-wider text-[#B8A6CC]">
            Main menu
          </p>
        )}

        <nav
          className={`${collapsed ? "mt-8 w-full" : "mt-3"} space-y-1.5`}
          aria-label="Main navigation"
        >
          {navItems.map((item) => {
            const active = isNavActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                aria-label={item.label}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center rounded-xl py-2.5 text-sm font-medium transition ${
                  collapsed ? "justify-center px-2.5" : "gap-3 px-3.5"
                } ${
                  active
                    ? "bg-white text-[#111827] shadow-sm font-semibold"
                    : "text-[#E5D9F2] hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className={active ? "text-[#111827]" : "text-[#D1C4DF]"}>
                  {item.icon}
                </span>
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      <div
        className={`pt-4 border-t border-white/10 ${
          collapsed ? "w-full flex justify-center" : ""
        }`}
      >
        <Link
          href={settingsHref}
          title={collapsed ? "Settings" : undefined}
          aria-label="Settings"
          onClick={() => setMobileMenuOpen(false)}
          className={`flex items-center rounded-xl py-2.5 text-sm font-medium transition ${
            collapsed ? "justify-center px-2.5 w-full" : "gap-3 px-3.5"
          } ${
            pathname === settingsHref
              ? "bg-white text-[#111827] shadow-sm font-semibold"
              : "text-[#E5D9F2] hover:bg-white/10 hover:text-white"
          }`}
        >
          <Settings className="h-4 w-4" />
          {!collapsed && <span>Settings</span>}
        </Link>
      </div>
    </div>
  );

  return (
    <div className="portal-shell-bg min-h-screen w-full p-2 sm:p-3 lg:p-4 flex">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex lg:shrink-0 lg:flex-col transition-all duration-200 ${
          sidebarCollapsed ? "lg:w-[76px]" : "lg:w-[232px]"
        }`}
      >
        {renderSidebarContent(sidebarCollapsed)}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="portal-shell-bg relative z-10 flex w-64 flex-col shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-3 top-5 rounded-lg p-1.5 text-white/80 hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
            {renderSidebarContent(false, false)}
          </aside>
        </div>
      )}

      {/* Main White Rounded Canvas */}
      <div className="flex-1 rounded-2xl sm:rounded-3xl bg-white shadow-2xl flex flex-col min-w-0 overflow-hidden">
        {/* Top Utility Bar */}
        <header className="flex items-center justify-between gap-3 border-b border-[#F0F0F4] px-4 py-3.5 sm:px-7">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-[#111827] hover:bg-[#F3F4F6] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
              <input
                type="search"
                value={searchQuery ?? ""}
                onChange={(e) => onSearchChange?.(e.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="w-full rounded-xl bg-[#F7F7F9] py-2 pl-9 pr-3 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#D900FF]"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Notifications"
              className="relative rounded-xl p-2 text-[#6B7280] hover:bg-[#F7F7F9] hover:text-[#111827] transition"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#D900FF]" />
            </button>

            <div className="flex items-center gap-2.5 rounded-xl border border-[#E5E7EB] px-2.5 py-1.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#111827] text-[11px] font-bold text-white">
                {userInitials}
              </div>
              <div className="hidden sm:block leading-tight">
                <p className="text-xs font-semibold text-[#111827]">
                  {userName}
                </p>
                <p className="text-[10px] text-[#6B7280]">{userRole}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 px-4 py-6 sm:px-7 sm:py-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
