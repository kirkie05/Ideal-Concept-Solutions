"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Sliders,
  Briefcase,
  ShoppingBag,
  GraduationCap,
  Calendar,
  BookOpen,
  Image as ImageIcon,
  Inbox,
  Users,
  Mail,
  Settings,
  Shield,
  History,
  Activity,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import type { StaffRole } from "@/lib/auth";

interface AdminShellProps {
  staff: {
    displayName: string;
    email: string;
    role: StaffRole;
  };
  children: React.ReactNode;
}

const ROLE_BADGE: Record<StaffRole, string> = {
  OWNER_ADMIN: "Owner/Admin",
  EDITOR: "Editor",
  OPERATIONS: "Operations",
};

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: StaffRole[];
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Overview",
    href: "/admin",
    icon: LayoutDashboard,
    roles: ["OWNER_ADMIN", "EDITOR", "OPERATIONS"],
  },
  {
    label: "Website Content",
    href: "/admin/content",
    icon: FileText,
    roles: ["OWNER_ADMIN", "EDITOR"],
  },
  {
    label: "Services",
    href: "/admin/services",
    icon: Sliders,
    roles: ["OWNER_ADMIN", "EDITOR"],
  },
  {
    label: "Products",
    href: "/admin/products",
    icon: ShoppingBag,
    roles: ["OWNER_ADMIN", "EDITOR"],
  },
  {
    label: "Training",
    href: "/admin/training",
    icon: GraduationCap,
    roles: ["OWNER_ADMIN", "EDITOR"],
  },
  {
    label: "Events",
    href: "/admin/events",
    icon: Calendar,
    roles: ["OWNER_ADMIN", "EDITOR"],
  },
  {
    label: "Projects",
    href: "/admin/projects",
    icon: Briefcase,
    roles: ["OWNER_ADMIN", "EDITOR"],
  },
  {
    label: "Insights",
    href: "/admin/insights",
    icon: BookOpen,
    roles: ["OWNER_ADMIN", "EDITOR"],
  },
  {
    label: "Media",
    href: "/admin/media",
    icon: ImageIcon,
    roles: ["OWNER_ADMIN", "EDITOR", "OPERATIONS"],
  },
  {
    label: "Enquiries",
    href: "/admin/enquiries",
    icon: Inbox,
    roles: ["OWNER_ADMIN", "OPERATIONS"],
  },
  {
    label: "Subscribers",
    href: "/admin/subscribers",
    icon: Users,
    roles: ["OWNER_ADMIN", "OPERATIONS"],
  },
  {
    label: "Email Delivery",
    href: "/admin/email-delivery",
    icon: Mail,
    roles: ["OWNER_ADMIN", "OPERATIONS"],
  },
  {
    label: "Review & History",
    href: "/admin/history",
    icon: History,
    roles: ["OWNER_ADMIN", "EDITOR"],
  },
  {
    label: "Settings",
    href: "/admin/settings",
    icon: Settings,
    roles: ["OWNER_ADMIN"],
  },
  {
    label: "Team & Access",
    href: "/admin/team",
    icon: Shield,
    roles: ["OWNER_ADMIN"],
  },
  {
    label: "Audit History",
    href: "/admin/audit",
    icon: Activity,
    roles: ["OWNER_ADMIN", "EDITOR", "OPERATIONS"],
  },
];

export function AdminShell({ staff, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const permitted = NAV_ITEMS.filter((item) => item.roles.includes(staff.role));

  async function handleSignOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/sign-in");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#06080b] text-[#f3f5f8] flex flex-col lg:flex-row">
      {/* Mobile Top Bar */}
      <div className="lg:hidden flex items-center justify-between border-b border-white/[0.08] bg-[#0a0d13] px-5 h-16">
        <span className="mono-kicker text-[#38e8ff]">ICS / ADMINISTRATION</span>
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle admin navigation"
          className="border border-white/15 p-2 text-[#f3f5f8]"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          mobileOpen ? "flex" : "hidden"
        } lg:flex w-full lg:w-64 shrink-0 flex-col justify-between border-r border-white/[0.08] bg-[#090c12]`}
      >
        <div>
          <div className="hidden lg:flex items-center justify-between border-b border-white/[0.08] px-5 h-16">
            <Link href="/admin" className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[#38e8ff]" />
              <span className="mono-kicker text-[11px] text-[#f3f5f8]">
                ICS / ADMIN
              </span>
            </Link>
            <Link
              href="/"
              target="_blank"
              title="Open live website"
              className="text-[#6c7a8e] hover:text-[#38e8ff] transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>

          <nav aria-label="Administration navigation" className="p-3 space-y-1">
            {permitted.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname === item.href ||
                    pathname?.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 text-sm transition-colors border ${
                    active
                      ? "border-[#38e8ff]/50 bg-[#38e8ff]/10 text-[#38e8ff] font-medium"
                      : "border-transparent text-[#9aa7ba] hover:bg-white/[0.03] hover:text-[#f3f5f8]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Account Footer */}
        <div className="border-t border-white/[0.08] p-4 space-y-3">
          <div>
            <p className="text-sm font-medium text-[#f3f5f8] truncate">
              {staff.displayName}
            </p>
            <p className="mono-kicker text-[10px] text-[#38e8ff] mt-0.5">
              {ROLE_BADGE[staff.role]}
            </p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full inline-flex items-center justify-center gap-2 border border-white/15 py-2 mono-kicker text-[10px] text-[#9aa7ba] hover:border-[#ff3b9a] hover:text-[#ff3b9a] transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Operational Workspace */}
      <main className="flex-1 min-w-0 p-6 sm:p-10 lg:p-12 overflow-x-hidden">
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
