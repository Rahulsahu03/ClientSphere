"use client";

import * as React from "react";
import Link from "next/link";
import {
  Bell,
  HelpCircle,
  LogIn,
  Menu,
  Plus,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface TopbarProps {
  title: string;
  breadcrumb?: string;
  onOpenMobileNav: () => void;
}

export function Topbar({ title, breadcrumb, onOpenMobileNav }: TopbarProps) {
  const [user, setUser] = React.useState<{
    firstName?: string;
    lastName?: string;
    email?: string;
    role?: string;
  } | null>(null);

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem("cs_user");
      if (raw) setUser(JSON.parse(raw));
    } catch {
      // ignore invalid JSON
    }
  }, []);

  const displayName =
    user?.firstName || user?.lastName
      ? `${user.firstName || ""} ${user.lastName || ""}`.trim()
      : user?.email || "Rahul Mehta";
  const displayRole = user?.role || "CRM Administrator";
  const initials = displayName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 lg:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation"
          className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          {breadcrumb && (
            <p className="text-[11px] font-medium text-slate-400">
              ClientSphere / {breadcrumb}
            </p>
          )}
          <h1 className="text-base font-semibold text-slate-900">{title}</h1>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        {/* Global Search */}
        <div className="relative hidden md:block">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            placeholder="Search leads, contacts, deals..."
            className="h-9 w-64 rounded-md border border-slate-200 bg-slate-50 pl-8 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#1e3a5f] focus:bg-white focus:outline-none"
          />
        </div>

        {/* Quick Create */}
        <Button size="sm" variant="primary" className="hidden sm:inline-flex">
          <Plus className="h-3.5 w-3.5" />
          <span>Quick Create</span>
        </Button>

        {/* Notifications */}
        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-teal-600" />
        </button>

        {/* Help */}
        <button
          type="button"
          aria-label="Help"
          className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
        >
          <HelpCircle className="h-4 w-4" />
        </button>

        {/* Sign In Link */}
        <Link href="/login">
          <Button size="sm" variant="outline" className="hidden sm:inline-flex">
            <LogIn className="h-3.5 w-3.5" />
            <span>Sign In</span>
          </Button>
        </Link>

        {/* User Avatar */}
        <div className="flex items-center gap-2 border-l border-slate-200 pl-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1e3a5f] text-xs font-semibold text-white">
            {initials || "CS"}
          </div>
          <div className="hidden text-left lg:block">
            <p className="text-xs font-medium text-slate-900">{displayName}</p>
            <p className="text-[11px] text-slate-500">{displayRole}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
