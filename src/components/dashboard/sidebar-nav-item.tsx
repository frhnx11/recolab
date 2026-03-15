"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface SidebarNavItemProps {
  href: string;
  label: string;
  icon: LucideIcon;
  isActive: boolean;
  isExpanded?: boolean;
}

export function SidebarNavItem({ href, label, icon: Icon, isActive, isExpanded = true }: SidebarNavItemProps) {
  return (
    <li>
      <Link
        href={href}
        className={cn(
          "flex items-center gap-4 rounded-xl py-4 text-sm font-medium",
          "transition-all duration-200",
          isExpanded ? "px-4" : "px-3 justify-center",
          isActive
            ? "bg-white/10 text-white"
            : "text-zinc-400 hover:bg-white/5 hover:text-white"
        )}
      >
        <Icon className="h-5 w-5 flex-shrink-0" strokeWidth={1.5} />
        {isExpanded && <span className="whitespace-nowrap">{label}</span>}
      </Link>
    </li>
  );
}
