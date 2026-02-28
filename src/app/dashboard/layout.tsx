"use client";

import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import Breadcrumbs from "@/components/dashboard/Breadcrumbs";
import GlobalSearch from "@/components/ui/GlobalSearch";
import PageTransition from "@/components/ui/PageTransition";
import NotificationDropdown from "@/components/ui/NotificationDropdown";
import KeyboardShortcuts from "@/components/ui/KeyboardShortcuts";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { UserButton } from "@clerk/nextjs";
import { useSidebarStore } from "@/stores/sidebar-store";
import { Menu, Keyboard } from "lucide-react";
import { clsx } from "clsx";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const collapsed = useSidebarStore((s) => s.collapsed);
  const toggleMobile = useSidebarStore((s) => s.toggleMobile);

  return (
    <div className="min-h-screen transition-colors duration-300 bg-background">
      <DashboardSidebar />
      <GlobalSearch />
      <KeyboardShortcuts />

      {/* Mobile top bar */}
      <div className={clsx(
        "fixed top-0 left-0 right-0 h-14 backdrop-blur-xl border-b border-border-theme flex items-center justify-between px-4 z-30 lg:hidden",
        "bg-surface/95"
      )}>
        <div className="flex items-center">
          <button
            onClick={toggleMobile}
            className="p-2 rounded-lg text-t-muted hover:text-t-primary hover:bg-purple-primary/10 transition-all"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="ml-3 text-sm font-semibold text-t-primary">Synora</span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <NotificationDropdown />
          <UserButton
            appearance={{
              elements: {
                avatarBox: "w-8 h-8 ring-2 ring-purple-primary/30",
              },
            }}
          />
        </div>
      </div>

      {/* Desktop header bar (notifications + shortcuts hint) */}
      <div
        className={clsx(
          "fixed top-0 right-0 h-14 hidden lg:flex items-center gap-2 px-6 z-30",
          collapsed ? "left-[68px]" : "left-[240px]"
        )}
      >
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "/", ctrlKey: true }))}
            className="p-2 rounded-lg text-t-muted hover:text-t-primary hover:bg-purple-primary/10 transition-all"
            title="Keyboard Shortcuts (Ctrl+/)"
          >
            <Keyboard className="h-4 w-4" />
          </button>
          <NotificationDropdown />
          <UserButton
            appearance={{
              elements: {
                avatarBox: "w-8 h-8 ring-2 ring-purple-primary/30",
              },
            }}
          />
        </div>
      </div>

      <main
        className={clsx(
          "min-h-screen transition-all duration-300",
          "pt-14 lg:pt-0",
          collapsed ? "lg:ml-[68px]" : "lg:ml-[240px]"
        )}
      >
        <PageTransition>
          <div className="px-6 pt-6 lg:px-8 lg:pt-8">
            <Breadcrumbs />
          </div>
          {children}
        </PageTransition>
      </main>
    </div>
  );
}
