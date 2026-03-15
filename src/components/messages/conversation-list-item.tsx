"use client";

interface ConversationListItemProps {
  conversation: {
    id: string;
    otherUser: {
      id: string;
      name: string | null;
      image: string | null;
      role: string;
    };
    lastMessage: {
      content: string;
      senderId: string;
      createdAt: string;
    } | null;
    unreadCount: number;
  };
  isActive: boolean;
  currentUserId: string;
  onClick: () => void;
}

function formatRelativeTime(dateStr: string) {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "now";
  if (diffMins < 60) return `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function ConversationListItem({
  conversation,
  isActive,
  currentUserId,
  onClick,
}: ConversationListItemProps) {
  const { otherUser, lastMessage, unreadCount } = conversation;
  const name = otherUser.name || "User";
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const preview = lastMessage
    ? lastMessage.senderId === currentUserId
      ? `You: ${lastMessage.content}`
      : lastMessage.content
    : "No messages yet";

  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors duration-150 ${
        isActive
          ? "bg-zinc-100"
          : "hover:bg-zinc-50"
      }`}
    >
      {/* Avatar */}
      <div className="relative flex-shrink-0">
        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-zinc-800 to-zinc-600 flex items-center justify-center overflow-hidden">
          {otherUser.image ? (
            <img
              src={otherUser.image}
              alt={name}
              className="h-full w-full rounded-full object-cover"
            />
          ) : (
            <span className="text-sm font-semibold text-white">{initials}</span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <span className={`text-sm truncate ${unreadCount > 0 ? "font-semibold text-zinc-900" : "font-medium text-zinc-900"}`}>
            {name}
          </span>
          {lastMessage && (
            <span className="text-xs text-zinc-400 flex-shrink-0 ml-2">
              {formatRelativeTime(lastMessage.createdAt)}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between mt-0.5">
          <p className={`text-sm truncate ${unreadCount > 0 ? "text-zinc-700 font-medium" : "text-zinc-500"}`}>
            {preview}
          </p>
          {unreadCount > 0 && (
            <span className="flex-shrink-0 ml-2 h-5 min-w-[20px] px-1.5 rounded-full bg-zinc-900 text-white text-xs font-semibold flex items-center justify-center">
              {unreadCount}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
