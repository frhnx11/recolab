"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface SidebarNavItemProps {
  href: string;
  label: string;
  icon: LucideIcon;
  isActive: boolean;
}

export function SidebarNavItem({ href, label, icon: Icon, isActive }: SidebarNavItemProps) {
  return (
    <li>
      <Link
        href={href}
        className={cn(
          "flex items-center gap-4 rounded-xl px-4 py-4 text-base font-medium",
          "transition-all duration-200",
          isActive
            ? "bg-white/10 text-white"
            : "text-zinc-400 hover:bg-white/5 hover:text-white"
        )}
      >
        <Icon className="h-6 w-6" />
        {label}
      </Link>
    </li>
  );
}
