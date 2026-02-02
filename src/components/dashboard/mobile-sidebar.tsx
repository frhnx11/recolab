"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { SidebarNavItem } from "./sidebar-nav-item";
import {
  Home,
  Compass,
  FolderKanban,
  GraduationCap,
  Microscope,
  Settings,
  User,
  X,
} from "lucide-react";

const navigationItems = [
  { href: "/dashboard/home", label: "Home", icon: Home },
  { href: "/dashboard/explore", label: "Explore", icon: Compass },
  { href: "/dashboard/projects", label: "Projects", icon: FolderKanban },
  { href: "/dashboard/student-portal", label: "Student Portal", icon: GraduationCap },
  { href: "/dashboard/instruments", label: "Instruments", icon: Microscope },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
  { href: "/dashboard/profile", label: "Profile", icon: User },
];

interface MobileSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  user: {
    name?: string | null;
    email?: string | null;
    role?: string;
  };
}

export function MobileSidebar({ isOpen, onClose, user }: MobileSidebarProps) {
  const pathname = usePathname();

  // Close sidebar on route change
  useEffect(() => {
    onClose();
  }, [pathname, onClose]);

  // Prevent body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-black/50 transition-opacity lg:hidden",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sidebar panel */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 lg:hidden",
          "bg-gradient-to-b from-black via-zinc-900 to-zinc-800",
          "transform transition-transform duration-300 ease-in-out",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Header with close button */}
        <div className="flex h-20 items-center justify-between px-6 border-b border-zinc-700">
          <div className="flex items-center gap-3">
            <Image
              src="/screen.jpg"
              alt="Recolab"
              width={40}
              height={40}
              className="rounded-lg"
            />
            <span className="text-2xl font-bold text-white">Recolab</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white transition-colors"
            aria-label="Close sidebar"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-[3] overflow-y-auto py-6 px-4">
          <ul className="space-y-2">
            {navigationItems.map((item) => (
              <SidebarNavItem
                key={item.href}
                href={item.href}
                label={item.label}
                icon={item.icon}
                isActive={pathname === item.href || pathname.startsWith(item.href + "/")}
              />
            ))}
          </ul>
        </nav>

        {/* User info at bottom */}
        <div className="flex-1 border-t border-zinc-700 p-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-zinc-600 flex items-center justify-center">
              <span className="text-base font-medium text-white">
                {user.name?.charAt(0) || user.email?.charAt(0) || "U"}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-base font-medium text-white truncate">{user.name}</p>
              <p className="text-sm text-zinc-400 truncate capitalize">{user.role?.toLowerCase()}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
