"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useClerk } from "@clerk/nextjs";
import {
  Zap,
  LayoutDashboard,
  Upload,
  FileText,
  GitBranch,
  ShieldCheck,
  Lightbulb,
  BarChart3,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  X,
} from "lucide-react";
import { clsx } from "clsx";
import { useSidebarStore } from "@/stores/sidebar-store";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/dashboard/upload", icon: Upload, label: "Upload Paper" },
  { href: "/dashboard/papers", icon: FileText, label: "My Papers" },
  { href: "/dashboard/viewer", icon: BookOpen, label: "Paper Viewer" },
  { href: "/dashboard/workflow", icon: GitBranch, label: "Workflow DAG" },
  { href: "/dashboard/citations", icon: ShieldCheck, label: "Citations" },
  { href: "/dashboard/gaps", icon: Lightbulb, label: "Gap Finder" },
  { href: "/dashboard/compare", icon: BarChart3, label: "Compare" },
];

const bottomItems = [
  { href: "/dashboard/settings", icon: Settings, label: "Settings" },
];

export default function DashboardSidebar() {
  const pathname = usePathname();
  const { collapsed, toggle, mobileOpen, setMobileOpen } = useSidebarStore();
  const { signOut } = useClerk();

  const handleSignOut = () => {
    signOut({ redirectUrl: "/" });
  };

  return (
    <>
      {/* Mobile overlay backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={clsx(
          "fixed left-0 top-0 h-screen border-r border-border-theme bg-surface/95 backdrop-blur-xl flex flex-col transition-all duration-300",
          // Mobile: off-screen by default, slide in when open
          mobileOpen ? "translate-x-0 z-50" : "-translate-x-full z-50",
          "lg:translate-x-0 lg:z-40",
          // Desktop: collapsible width
          collapsed ? "w-[240px] lg:w-[68px]" : "w-[240px]"
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-border-theme">
          <Link href="/" className="flex items-center gap-2 overflow-hidden">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-primary/20 border border-purple-primary/30">
              <Zap className="h-4 w-4 text-purple-light" />
            </div>
            {(!collapsed || mobileOpen) && (
              <span className="text-lg font-bold text-t-primary whitespace-nowrap lg:hidden xl:inline">
                Synora
              </span>
            )}
            {!collapsed && (
              <span className="text-lg font-bold text-t-primary whitespace-nowrap hidden lg:inline">
                Synora
              </span>
            )}
          </Link>
          {/* Close button on mobile */}
          <button
            onClick={() => setMobileOpen(false)}
            className="p-1 rounded-md text-t-muted hover:text-t-primary hover:bg-purple-primary/10 transition-colors lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
          {/* Collapse button on desktop */}
          <button
            onClick={toggle}
            className="hidden lg:block p-1 rounded-md text-t-muted hover:text-t-primary hover:bg-purple-primary/10 transition-colors"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname?.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={clsx(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                  isActive
                    ? "bg-purple-primary/15 text-purple-light border border-purple-primary/20"
                    : "text-t-secondary hover:text-t-primary hover:bg-surface-hover border border-transparent"
                )}
                title={collapsed ? item.label : undefined}
              >
                <item.icon
                  className={clsx(
                    "h-[18px] w-[18px] shrink-0",
                    isActive ? "text-purple-light" : "text-t-muted group-hover:text-t-secondary"
                  )}
                />
                {/* Always show labels on mobile, respect collapsed on desktop */}
                <span className={clsx("whitespace-nowrap", collapsed ? "lg:hidden" : "")}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom section */}
        <div className="px-3 py-4 border-t border-border-theme space-y-1">
          {bottomItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-t-secondary hover:text-t-primary hover:bg-surface-hover transition-all"
              title={collapsed ? item.label : undefined}
            >
              <item.icon className="h-[18px] w-[18px] shrink-0 text-t-muted" />
              <span className={clsx("whitespace-nowrap", collapsed ? "lg:hidden" : "")}>
                {item.label}
              </span>
            </Link>
          ))}
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-t-secondary hover:text-red-400 hover:bg-red-500/5 transition-all"
          >
            <LogOut className="h-[18px] w-[18px] shrink-0 text-t-muted" />
            <span className={clsx("whitespace-nowrap", collapsed ? "lg:hidden" : "")}>
              Sign Out
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
