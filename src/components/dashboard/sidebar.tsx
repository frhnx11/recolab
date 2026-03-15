"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { SidebarNavItem } from "./sidebar-nav-item";
import { getNavItemsForRole } from "@/lib/constants/navigation";

interface SidebarProps {
  user: {
    name?: string | null;
    email?: string | null;
    role?: string;
  };
}

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const [isExpanded, setIsExpanded] = useState(false);

  const navigationItems = getNavItemsForRole(user.role);

  return (
    <aside
      className={cn(
        "hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 z-50",
        "bg-black border-r border-zinc-700",
        "transition-all duration-300 ease-in-out",
        isExpanded ? "lg:w-64" : "lg:w-16"
      )}
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
    >
      {/* Logo Section */}
      <div className={cn(
        "flex h-16 items-center gap-3 border-b border-zinc-700",
        isExpanded ? "px-6" : "px-3 justify-center"
      )}>
        <Image
          src="/screen.jpg"
          alt="Recolab"
          width={32}
          height={32}
          className="rounded-lg flex-shrink-0"
        />
        {isExpanded && (
          <Image
            src="/logotext.png"
            alt="Recolab"
            width={120}
            height={28}
            className="flex-shrink-0 ml-4"
          />
        )}
      </div>

      {/* Navigation */}
      <nav className={cn("flex-1 py-6", isExpanded ? "px-4" : "px-2")}>
        <ul className="space-y-3">
          {navigationItems.map((item) => (
            <SidebarNavItem
              key={item.href}
              href={item.href}
              label={item.label}
              icon={item.icon}
              isActive={pathname === item.href || pathname.startsWith(item.href + "/")}
              isExpanded={isExpanded}
            />
          ))}
        </ul>
      </nav>

      {/* User info at bottom */}
      <div className={cn(
        "border-t border-zinc-700",
        isExpanded ? "p-4" : "p-2"
      )}>
        <div className={cn(
          "flex items-center gap-3",
          !isExpanded && "justify-center"
        )}>
          <div className={cn(
            "rounded-full bg-zinc-600 flex items-center justify-center flex-shrink-0",
            isExpanded ? "h-10 w-10" : "h-8 w-8"
          )}>
            <span className={cn(
              "font-medium text-white",
              isExpanded ? "text-base" : "text-sm"
            )}>
              {user.name?.charAt(0) || user.email?.charAt(0) || "U"}
            </span>
          </div>
          {isExpanded && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user.name}</p>
              <p className="text-xs text-zinc-400 truncate capitalize">{user.role?.toLowerCase()}</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
