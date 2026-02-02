"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { UserMenu } from "./user-menu";
import { MobileSidebar } from "./mobile-sidebar";
import { Menu, Bell } from "lucide-react";

interface HeaderProps {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role?: string;
  };
}

export function Header({ user }: HeaderProps) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  return (
    <>
      <header
        className={cn(
          "flex h-16 items-center justify-between px-4 lg:px-6",
          "bg-gradient-to-r from-black via-zinc-900 to-zinc-800",
          "border-b border-zinc-700"
        )}
      >
        {/* Mobile menu button */}
        <button
          type="button"
          className="lg:hidden p-2 text-zinc-400 hover:text-white transition-colors"
          onClick={() => setIsMobileSidebarOpen(true)}
          aria-label="Open sidebar"
        >
          <Menu className="h-6 w-6" />
        </button>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Right side: notifications, user menu */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            className="p-2 text-zinc-400 hover:text-white transition-colors"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
          </button>

          <UserMenu user={user} />
        </div>
      </header>

      <MobileSidebar
        isOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
        user={user}
      />
    </>
  );
}
