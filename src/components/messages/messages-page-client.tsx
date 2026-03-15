"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ArrowLeft, MessageSquare } from "lucide-react";
import { ConversationListItem } from "./conversation-list-item";
import { MessageBubble } from "./message-bubble";
import { MessageInput } from "./message-input";

interface Conversation {
  id: string;
  otherUser: {
    id: string;
    name: string | null;
    image: string | null;
    role: string;
    profileId: string | null;
    studentProfileId: string | null;
  };
  lastMessage: {
    content: string;
    senderId: string;
    createdAt: string;
  } | null;
  unreadCount: number;
  updatedAt: string;
}

interface Message {
  id: string;
  content: string;
  senderId: string;
  createdAt: string;
}

interface MessagesPageClientProps {
  currentUserId: string;
  currentUserRole: string;
}

export function MessagesPageClient({ currentUserId, currentUserRole }: MessagesPageClientProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const userId = searchParams.get("userId");
  const urlTab = searchParams.get("tab");

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [tab, setTab] = useState<"professors" | "students">(
    urlTab === "professors" || urlTab === "students"
      ? urlTab
      : currentUserRole === "STUDENT" ? "professors" : "students"
  );
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [showChat, setShowChat] = useState(false); // mobile: show chat panel

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pollConvRef = useRef<ReturnType<typeof setInterval>>(undefined);
  const pollMsgRef = useRef<ReturnType<typeof setInterval>>(undefined);
  const initializedRef = useRef(false);

  const activeConversation = conversations.find((c) => c.id === activeConversationId);

  // Fetch conversation list
  const fetchConversations = useCallback(async (tabFilter?: string) => {
    try {
      const res = await fetch(`/api/messages/conversations?tab=${tabFilter ?? tab}`);
      if (res.ok) {
        const data = await res.json();
        setConversations(data.conversations);
      }
    } catch {
      // ignore polling errors
    }
  }, [tab]);

  // Fetch messages for active conversation
  const fetchMessages = useCallback(async (convId: string) => {
    try {
      const res = await fetch(`/api/messages/conversations/${convId}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages.reverse());
      }
    } catch {
      // ignore polling errors
    }
  }, []);

  // Initial load + handle ?userId param
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const init = async () => {
      if (userId) {
        // Set the correct tab based on URL param
        const targetTab = urlTab === "professors" || urlTab === "students" ? urlTab : tab;
        // Find or create conversation with this user
        try {
          const res = await fetch("/api/messages/conversations", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId }),
          });
          if (res.ok) {
            const data = await res.json();
            // Fetch conversations list with the correct tab
            await fetchConversations(targetTab);
            setActiveConversationId(data.conversationId);
            setShowChat(true);
            setMessagesLoading(true);
            await fetchMessages(data.conversationId);
            setMessagesLoading(false);
          }
        } catch {
          // fallback to just loading conversations
          await fetchConversations(targetTab);
        }
        // Clean URL params
        router.replace("/dashboard/messages", { scroll: false });
      } else {
        await fetchConversations();
      }
      setLoading(false);
    };

    init();
  }, [userId, fetchConversations, fetchMessages, router]);

  // Refetch conversations when tab changes
  useEffect(() => {
    if (!initializedRef.current) return;
    fetchConversations(tab);
  }, [tab, fetchConversations]);

  // Poll conversations every 5s
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        clearInterval(pollConvRef.current);
      } else {
        pollConvRef.current = setInterval(() => fetchConversations(), 5000);
      }
    };

    pollConvRef.current = setInterval(() => fetchConversations(), 5000);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearInterval(pollConvRef.current);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [fetchConversations]);

  // Poll messages every 3s when a conversation is active
  useEffect(() => {
    clearInterval(pollMsgRef.current);
    if (!activeConversationId) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        clearInterval(pollMsgRef.current);
      } else {
        pollMsgRef.current = setInterval(
          () => fetchMessages(activeConversationId),
          3000
        );
      }
    };

    pollMsgRef.current = setInterval(
      () => fetchMessages(activeConversationId),
      3000
    );
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearInterval(pollMsgRef.current);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [activeConversationId, fetchMessages]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Select a conversation
  const handleSelectConversation = async (convId: string) => {
    setActiveConversationId(convId);
    setShowChat(true);
    setMessagesLoading(true);
    await fetchMessages(convId);
    setMessagesLoading(false);
  };

  // Send message (optimistic)
  const handleSend = async (content: string) => {
    if (!activeConversationId) return;

    const optimisticMsg: Message = {
      id: `temp-${Date.now()}`,
      content,
      senderId: currentUserId,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, optimisticMsg]);

    try {
      const res = await fetch(
        `/api/messages/conversations/${activeConversationId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        setMessages((prev) =>
          prev.map((m) => (m.id === optimisticMsg.id ? data.message : m))
        );
        // Update conversation list to show latest message
        fetchConversations();
      } else {
        // Remove optimistic message on failure
        setMessages((prev) => prev.filter((m) => m.id !== optimisticMsg.id));
      }
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== optimisticMsg.id));
    }
  };

  const otherUser = activeConversation?.otherUser;
  const otherName = otherUser?.name || "User";
  const otherInitials = otherName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="-m-6 flex h-[calc(100vh-4rem)] bg-white border border-zinc-200 rounded-none overflow-hidden">
      {/* Left Panel - Conversation List */}
      <div
        className={`w-full md:w-80 md:flex-shrink-0 flex flex-col border-r border-zinc-200 ${
          showChat ? "hidden md:flex" : "flex"
        }`}
      >
        {/* Tabs */}
        <div className="flex border-b border-zinc-200">
          <button
            onClick={() => setTab("professors")}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              tab === "professors"
                ? "text-zinc-900 border-b-2 border-zinc-900"
                : "text-zinc-500 hover:text-zinc-700"
            }`}
          >
            Professors
          </button>
          <button
            onClick={() => setTab("students")}
            className={`flex-1 py-3 text-sm font-medium transition-colors ${
              tab === "students"
                ? "text-zinc-900 border-b-2 border-zinc-900"
                : "text-zinc-500 hover:text-zinc-700"
            }`}
          >
            Students
          </button>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="h-6 w-6 border-2 border-zinc-300 border-t-zinc-900 rounded-full animate-spin" />
            </div>
          ) : conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full px-6 text-center">
              <MessageSquare className="h-10 w-10 text-zinc-300 mb-3" />
              <p className="text-sm text-zinc-500">No conversations yet</p>
              <p className="text-xs text-zinc-400 mt-1">
                Visit a profile and tap &quot;Message&quot; to start chatting
              </p>
            </div>
          ) : (
            conversations.map((conv) => (
              <ConversationListItem
                key={conv.id}
                conversation={conv}
                isActive={conv.id === activeConversationId}
                currentUserId={currentUserId}
                onClick={() => handleSelectConversation(conv.id)}
              />
            ))
          )}
        </div>
      </div>

      {/* Right Panel - Chat */}
      <div
        className={`flex-1 flex flex-col ${
          showChat ? "flex" : "hidden md:flex"
        }`}
      >
        {activeConversationId && otherUser ? (
          <>
            {/* Chat Header */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-200 bg-white">
              <button
                onClick={() => setShowChat(false)}
                className="md:hidden p-1 -ml-1 text-zinc-600 hover:text-zinc-900"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-zinc-800 to-zinc-600 flex items-center justify-center overflow-hidden flex-shrink-0">
                {otherUser.image ? (
                  <img
                    src={otherUser.image}
                    alt={otherName}
                    className="h-full w-full rounded-full object-cover"
                  />
                ) : (
                  <span className="text-sm font-semibold text-white">
                    {otherInitials}
                  </span>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-zinc-900 truncate">
                  {otherName}
                </p>
                <p className="text-xs text-zinc-500">
                  {otherUser.role === "RESEARCHER" ? "Professor" : "Student"}
                </p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
              {messagesLoading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="h-6 w-6 border-2 border-zinc-300 border-t-zinc-900 rounded-full animate-spin" />
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <p className="text-sm text-zinc-500">No messages yet</p>
                  <p className="text-xs text-zinc-400 mt-1">
                    Send a message to start the conversation
                  </p>
                </div>
              ) : (
                messages.map((msg) => (
                  <MessageBubble
                    key={msg.id}
                    content={msg.content}
                    createdAt={msg.createdAt}
                    isOwn={msg.senderId === currentUserId}
                  />
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <MessageInput onSend={handleSend} />
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
            <MessageSquare className="h-12 w-12 text-zinc-300 mb-4" />
            <p className="text-lg font-medium text-zinc-700">Your Messages</p>
            <p className="text-sm text-zinc-500 mt-1">
              Select a conversation to start chatting
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
