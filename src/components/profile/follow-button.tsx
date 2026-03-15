"use client";

import { useState } from "react";
import { UserPlus, UserCheck, UserMinus, Loader2 } from "lucide-react";

interface FollowButtonProps {
  targetUserId: string;
  initialIsFollowing: boolean;
  onFollowChange?: (following: boolean, followersCount: number, followingCount: number) => void;
}

export function FollowButton({ targetUserId, initialIsFollowing, onFollowChange }: FollowButtonProps) {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [isHovered, setIsHovered] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = async () => {
    if (isLoading) return;

    setIsLoading(true);
    const prevState = isFollowing;
    setIsFollowing(!prevState); // optimistic

    try {
      const res = await fetch("/api/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ followingId: targetUserId }),
      });

      if (!res.ok) {
        setIsFollowing(prevState); // revert
        return;
      }

      const data = await res.json();
      setIsFollowing(data.following);
      onFollowChange?.(data.following, data.followersCount, data.followingCount);
    } catch {
      setIsFollowing(prevState); // revert
    } finally {
      setIsLoading(false);
    }
  };

  const showUnfollow = isFollowing && isHovered && !isLoading;

  return (
    <button
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      disabled={isLoading}
      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 disabled:opacity-70 ${
        showUnfollow
          ? "bg-red-50 text-red-600 border border-red-200 hover:bg-red-100"
          : isFollowing
            ? "bg-zinc-900 text-white border border-zinc-900"
            : "bg-white text-zinc-900 border border-zinc-300 hover:bg-zinc-50 hover:border-zinc-400"
      }`}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : showUnfollow ? (
        <UserMinus className="h-4 w-4" />
      ) : isFollowing ? (
        <UserCheck className="h-4 w-4" />
      ) : (
        <UserPlus className="h-4 w-4" />
      )}
      {isLoading
        ? "..."
        : showUnfollow
          ? "Unfollow"
          : isFollowing
            ? "Following"
            : "Follow"}
    </button>
  );
}
