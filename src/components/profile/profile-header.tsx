import { BadgeCheck, ExternalLink, Pencil, Users } from "lucide-react";
import { FollowButton } from "./follow-button";
import { MessageButton } from "@/components/messages/message-button";

interface ProfileHeaderProps {
  name: string;
  institution: string | null;
  department: string | null;
  title: string | null;
  isVerified: boolean;
  orcidId: string | null;
  image?: string | null;
  showEditButton?: boolean;
  onEditClick?: () => void;
  followersCount?: number;
  followingCount?: number;
  showFollowButton?: boolean;
  targetUserId?: string;
  initialIsFollowing?: boolean;
  onFollowersClick?: () => void;
  onFollowingClick?: () => void;
  onFollowChange?: (following: boolean, followersCount: number, followingCount: number) => void;
}

export function ProfileHeader({
  name,
  institution,
  department,
  title,
  isVerified,
  orcidId,
  image,
  showEditButton = false,
  onEditClick,
  followersCount,
  followingCount,
  showFollowButton = false,
  targetUserId,
  initialIsFollowing = false,
  onFollowersClick,
  onFollowingClick,
  onFollowChange,
}: ProfileHeaderProps) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="relative bg-white rounded-2xl border border-zinc-200/80 shadow-sm overflow-hidden">
      {/* Subtle gradient header background */}
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-br from-zinc-100 via-zinc-50 to-white" />

      <div className="relative px-6 pt-8 pb-6">
        <div className="flex items-start gap-6">
          {/* Avatar with ring effect */}
          <div className="relative flex-shrink-0">
            <div className="h-28 w-28 rounded-full p-1 bg-gradient-to-br from-zinc-300 via-zinc-200 to-zinc-100 shadow-lg">
              <div className="h-full w-full rounded-full bg-gradient-to-br from-zinc-800 to-zinc-600 flex items-center justify-center overflow-hidden">
                {image ? (
                  <img
                    src={image}
                    alt={name}
                    className="h-full w-full rounded-full object-cover"
                  />
                ) : (
                  <span className="text-3xl font-bold text-white tracking-tight">
                    {initials}
                  </span>
                )}
              </div>
            </div>
            {/* Verified indicator on avatar */}
            {isVerified && (
              <div className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full bg-white shadow-md flex items-center justify-center">
                <BadgeCheck className="h-5 w-5 text-zinc-800" />
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0 pt-2">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-zinc-900 tracking-tight truncate">
                {name}
              </h1>
            </div>

            {(institution || department || title) && (
              <p className="mt-2 text-base text-zinc-600 font-medium">
                {title && <span>{title}</span>}
                {title && (department || institution) && <span>, </span>}
                {department && <span>{department}</span>}
                {department && institution && <span> at </span>}
                {!department && title && institution && <span> at </span>}
                {institution && <span>{institution}</span>}
              </p>
            )}

            {/* Badges */}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {isVerified && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-900 text-white text-sm font-medium">
                  <BadgeCheck className="h-4 w-4" />
                  Verified Researcher
                </span>
              )}
              {orcidId && (
                <a
                  href={`https://orcid.org/${orcidId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-100 text-zinc-700 text-sm font-medium hover:bg-zinc-200 transition-all duration-200"
                >
                  <svg className="h-4 w-4" viewBox="0 0 256 256">
                    <path
                      fill="#A6CE39"
                      d="M256 128c0 70.7-57.3 128-128 128S0 198.7 0 128 57.3 0 128 0s128 57.3 128 128z"
                    />
                    <path
                      fill="#fff"
                      d="M86.3 186.2H70.9V79.1h15.4v107.1zM78.6 56.5c-5.5 0-10-4.5-10-10s4.5-10 10-10 10 4.5 10 10-4.5 10-10 10zM108.9 79.1h41.6c39.6 0 57 28.3 57 53.6 0 27.5-21.5 53.6-56.8 53.6h-41.8V79.1zm15.4 93.3h24.5c34.9 0 42.9-26.5 42.9-39.7 0-21.5-13.7-39.7-43.7-39.7h-23.7v79.4z"
                    />
                  </svg>
                  ORCID
                  <ExternalLink className="h-3 w-3 opacity-50 group-hover:opacity-100 transition-opacity" />
                </a>
              )}
              {followersCount !== undefined && (
                <button
                  onClick={onFollowersClick}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-100 text-zinc-700 text-sm font-medium hover:bg-zinc-200 transition-all duration-200"
                >
                  <Users className="h-4 w-4" />
                  <span className="font-semibold">{followersCount}</span> Followers
                </button>
              )}
              {followingCount !== undefined && (
                <button
                  onClick={onFollowingClick}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-100 text-zinc-700 text-sm font-medium hover:bg-zinc-200 transition-all duration-200"
                >
                  <span className="font-semibold">{followingCount}</span> Following
                </button>
              )}
            </div>
          </div>

          {/* Edit Button */}
          {showEditButton && onEditClick && (
            <button
              onClick={onEditClick}
              className="absolute top-6 right-6 inline-flex items-center gap-2 px-4 py-2.5 bg-zinc-900 text-white rounded-xl text-sm font-medium hover:bg-zinc-800 active:bg-zinc-950 shadow-sm hover:shadow-md transition-all duration-200"
            >
              <Pencil className="h-4 w-4" />
              Edit Profile
            </button>
          )}

          {/* Follow + Message Buttons (top-right on other users' profiles) */}
          {showFollowButton && targetUserId && (
            <div className="absolute top-6 right-6 flex items-center gap-2">
              <FollowButton
                targetUserId={targetUserId}
                initialIsFollowing={initialIsFollowing}
                onFollowChange={onFollowChange}
              />
              <MessageButton targetUserId={targetUserId} targetUserRole="RESEARCHER" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
