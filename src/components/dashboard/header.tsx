"use client";

import { useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { UserMenu } from "./user-menu";
import { MobileSidebar } from "./mobile-sidebar";
import { Menu, Bell } from "lucide-react";
import Image from "next/image";

const exploreTabs = [
  { id: "professors", label: "Professors", href: "/dashboard/explore?tab=professors" },
  { id: "students", label: "Students", href: "/dashboard/explore?tab=students" },
  { id: "publications", label: "Publications", href: "/dashboard/explore?tab=publications" },
  { id: "institutes", label: "Institutes", href: "/dashboard/explore?tab=institutes" },
];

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
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isExplorePage = pathname.startsWith("/dashboard/explore");
  const activeTab = searchParams.get("tab") || "professors";

  return (
    <>
      <header
        className={cn(
          "relative flex h-16 items-center justify-between px-4 lg:px-6",
          "bg-black",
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

        {/* Logo text - visible on desktop, positioned to align with sidebar expanded logo */}
        <div className="hidden lg:block absolute left-5">
          <Image
            src="/logotext.png"
            alt="Recolab"
            width={120}
            height={28}
          />
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Explore tabs - only visible on explore page, centered (hidden for admin) */}
        {isExplorePage && user.role !== "ADMIN" && (
          <nav className="hidden lg:flex items-center justify-center absolute left-1/2 -translate-x-1/2">
            <div className="flex items-center">
              {exploreTabs.map((tab, index) => {
                const isActive = activeTab === tab.id;
                return (
                  <div key={tab.id} className="flex items-center">
                    {index > 0 && (
                      <div className="h-5 w-px bg-zinc-600" />
                    )}
                    <Link
                      href={tab.href}
                      className={cn(
                        "px-8 py-2 text-[13px] font-medium tracking-widest transition-all duration-200 font-[family-name:var(--font-space-grotesk)]",
                        isActive
                          ? "bg-white text-black"
                          : "text-white/80 hover:bg-white hover:text-black"
                      )}
                    >
                      {tab.label}
                    </Link>
                  </div>
                );
              })}
            </div>
          </nav>
        )}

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
