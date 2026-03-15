"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { X, Search, Loader2, Users } from "lucide-react";

interface FollowUser {
  id: string;
  name: string | null;
  image: string | null;
  institution: string | null;
  profileId: string | null;
  studentProfileId: string | null;
  role: string;
}

interface FollowersModalProps {
  userId: string;
  isOpen: boolean;
  onClose: () => void;
  initialTab: "followers" | "following";
  followersCount: number;
  followingCount: number;
}

export function FollowersModal({
  userId,
  isOpen,
  onClose,
  initialTab,
  followersCount,
  followingCount,
}: FollowersModalProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"followers" | "following">(initialTab);
  const [roleTab, setRoleTab] = useState<"professors" | "students">("professors");
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<FollowUser[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const fetchUsers = useCallback(async (tab: string, query: string) => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({ type: tab });
      if (query) params.set("search", query);
      const res = await fetch(`/api/follow/${userId}?${params}`);
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
      }
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  // Reset when modal opens
  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setSearch("");
      setUsers([]);
      fetchUsers(initialTab, "");
    }
  }, [isOpen, initialTab, fetchUsers]);

  // Refetch when tab changes
  useEffect(() => {
    if (isOpen) {
      setSearch("");
      setRoleTab("professors");
      fetchUsers(activeTab, "");
    }
  }, [activeTab, isOpen, fetchUsers]);

  // Debounced search
  useEffect(() => {
    if (!isOpen) return;
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => {
      fetchUsers(activeTab, search);
    }, 300);
    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, [search, activeTab, isOpen, fetchUsers]);

  // Prevent body scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  // Close on escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredUsers = users.filter((u) =>
    roleTab === "professors" ? u.role === "RESEARCHER" : u.role === "STUDENT"
  );

  const handleUserClick = (user: FollowUser) => {
    onClose();
    if (user.role === "STUDENT" && user.studentProfileId) {
      router.push(`/dashboard/students/${user.studentProfileId}`);
    } else if (user.profileId) {
      router.push(`/dashboard/researchers/${user.profileId}`);
    }
  };

  const initials = (name: string | null) =>
    (name || "U")
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[80vh] overflow-hidden animate-in zoom-in-95 fade-in duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-zinc-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-zinc-600" />
                <h2 className="text-lg font-bold text-zinc-900">Connections</h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 rounded-xl transition-all duration-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex mt-4 gap-1 bg-zinc-100 rounded-xl p-1">
              <button
                onClick={() => setActiveTab("followers")}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                  activeTab === "followers"
                    ? "bg-white text-zinc-900 shadow-sm"
                    : "text-zinc-500 hover:text-zinc-700"
                }`}
              >
                Followers ({followersCount})
              </button>
              <button
                onClick={() => setActiveTab("following")}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                  activeTab === "following"
                    ? "bg-white text-zinc-900 shadow-sm"
                    : "text-zinc-500 hover:text-zinc-700"
                }`}
              >
                Following ({followingCount})
              </button>
            </div>

            {/* Search */}
            <div className="relative mt-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name..."
                className="w-full pl-9 pr-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 transition-all duration-200"
              />
            </div>

            {/* Role Sub-tabs */}
            <div className="flex mt-3 border-b border-zinc-200">
              <button
                onClick={() => setRoleTab("professors")}
                className={`flex-1 py-2 text-sm font-medium border-b-2 transition-all duration-200 ${
                  roleTab === "professors"
                    ? "border-zinc-900 text-zinc-900"
                    : "border-transparent text-zinc-500 hover:text-zinc-700"
                }`}
              >
                Professors
              </button>
              <button
                onClick={() => setRoleTab("students")}
                className={`flex-1 py-2 text-sm font-medium border-b-2 transition-all duration-200 ${
                  roleTab === "students"
                    ? "border-zinc-900 text-zinc-900"
                    : "border-transparent text-zinc-500 hover:text-zinc-700"
                }`}
              >
                Students
              </button>
            </div>
          </div>

          {/* User List */}
          <div className="overflow-y-auto max-h-[calc(80vh-220px)]">
            {isLoading ? (
              <div className="py-12 flex flex-col items-center gap-3">
                <Loader2 className="h-6 w-6 text-zinc-400 animate-spin" />
                <p className="text-sm text-zinc-500">Loading...</p>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="py-12 text-center">
                <Users className="h-10 w-10 text-zinc-300 mx-auto mb-3" />
                <p className="text-sm text-zinc-500">
                  {search
                    ? `No ${roleTab === "professors" ? "professors" : "students"} found`
                    : activeTab === "followers"
                      ? `No ${roleTab === "professors" ? "professors" : "students"} yet`
                      : `Not following any ${roleTab === "professors" ? "professors" : "students"} yet`}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-zinc-100">
                {filteredUsers.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => handleUserClick(user)}
                    disabled={!user.profileId && !user.studentProfileId}
                    className="w-full px-6 py-3 flex items-center gap-3 hover:bg-zinc-50 transition-colors text-left disabled:opacity-60 disabled:cursor-default"
                  >
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-zinc-800 to-zinc-600 flex items-center justify-center flex-shrink-0 overflow-hidden">
                      {user.image ? (
                        <img
                          src={user.image}
                          alt={user.name || "User"}
                          className="h-full w-full rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-sm font-bold text-white">
                          {initials(user.name)}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-zinc-900 truncate">
                        {user.name || "Unknown"}
                      </p>
                      {user.institution && (
                        <p className="text-xs text-zinc-500 truncate">
                          {user.institution}
                        </p>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
