"use client";

import { useRouter } from "next/navigation";
import { MessageSquare } from "lucide-react";

interface MessageButtonProps {
  targetUserId: string;
  targetUserRole?: string;
}

export function MessageButton({ targetUserId, targetUserRole }: MessageButtonProps) {
  const router = useRouter();

  const handleClick = () => {
    const roleParam = targetUserRole === "RESEARCHER" ? "professors" : targetUserRole === "STUDENT" ? "students" : "";
    const url = `/dashboard/messages?userId=${targetUserId}${roleParam ? `&tab=${roleParam}` : ""}`;
    router.push(url);
  };

  return (
    <button
      onClick={handleClick}
      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium bg-white text-zinc-900 border border-zinc-300 hover:bg-zinc-50 hover:border-zinc-400 transition-all duration-200"
    >
      <MessageSquare className="h-4 w-4" />
      Message
    </button>
  );
}
