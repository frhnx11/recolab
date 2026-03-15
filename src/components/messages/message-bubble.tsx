"use client";

interface MessageBubbleProps {
  content: string;
  createdAt: string;
  isOwn: boolean;
}

export function MessageBubble({ content, createdAt, isOwn }: MessageBubbleProps) {
  const time = new Date(createdAt).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[70%] rounded-2xl px-4 py-2.5 ${
          isOwn
            ? "bg-zinc-900 text-white"
            : "bg-zinc-100 text-zinc-900"
        }`}
      >
        <p className="text-sm whitespace-pre-wrap break-words">{content}</p>
        <p
          className={`text-[11px] mt-1 ${
            isOwn ? "text-zinc-400" : "text-zinc-500"
          }`}
        >
          {time}
        </p>
      </div>
    </div>
  );
}
