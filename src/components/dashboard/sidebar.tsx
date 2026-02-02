"use client";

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

interface SidebarProps {
  user: {
    name?: string | null;
    email?: string | null;
    role?: string;
  };
}

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0",
        "bg-gradient-to-b from-black via-zinc-900 to-zinc-800",
        "border-r border-zinc-700"
      )}
    >
      {/* Logo Section */}
      <div className="flex h-20 items-center gap-3 px-6 border-b border-zinc-700">
        <Image
          src="/screen.jpg"
          alt="Recolab"
          width={40}
          height={40}
          className="rounded-lg"
        />
        <span className="text-2xl font-bold text-white">Recolab</span>
      </div>

      {/* Navigation - takes ~75% of remaining space */}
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

      {/* User info at bottom - takes ~25% */}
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
  );
}
