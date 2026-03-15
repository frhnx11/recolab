"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Building2, Loader2, X, Check, AlertCircle, Search, Eye, EyeOff, ArrowLeft, Mail, Lock } from "lucide-react";

interface Institute {
  id: string;
  name: string;
  countryCode: string | null;
  type: string | null;
  city: string | null;
}

interface CreateInstituteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
}

export function CreateInstituteModal({ isOpen, onClose, onCreated }: CreateInstituteModalProps) {
  const searchRef = useRef<HTMLDivElement>(null);

  // Phase state
  const [phase, setPhase] = useState<"select" | "credentials">("select");

  // Phase 1 - Institute search
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<(Institute & { hasAccount?: boolean })[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedInstitute, setSelectedInstitute] = useState<Institute | null>(null);

  // Phase 2 - Credentials
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Shared state
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setPhase("select");
      setSearchQuery("");
      setSearchResults([]);
      setSelectedInstitute(null);
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setShowPassword(false);
      setShowConfirmPassword(false);
      setError(null);
      setSuccess(null);
    }
  }, [isOpen]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Close on escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !isLoading) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, isLoading, onClose]);

  // Search institutes with debounce
  const searchInstitutes = useCallback(async (query: string) => {
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      // Use admin API to also get hasAccount info
      const res = await fetch(`/api/admin/institutes?q=${encodeURIComponent(query)}&limit=10`);
      if (res.ok) {
        const data = await res.json();
        setSearchResults(data.institutes);
      }
    } catch (err) {
      console.error("Institute search error:", err);
    } finally {
      setIsSearching(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery) {
        searchInstitutes(searchQuery);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, searchInstitutes]);

  const handleSelectInstitute = (institute: Institute & { hasAccount?: boolean }) => {
    if (institute.hasAccount) return;
    setSelectedInstitute(institute);
    setPhase("credentials");
    setError(null);
  };

  const handleBack = () => {
    setPhase("select");
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInstitute) return;

    setError(null);
    setIsLoading(true);

    try {
      if (password !== confirmPassword) {
        setError("Passwords do not match");
        setIsLoading(false);
        return;
      }

      if (password.length < 8) {
        setError("Password must be at least 8 characters");
        setIsLoading(false);
        return;
      }

      const res = await fetch("/api/admin/institutes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instituteId: selectedInstitute.id,
          email,
          password,
          confirmPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to create account");
        return;
      }

      setSuccess("Institute account created successfully!");
      setTimeout(() => {
        onCreated();
        onClose();
      }, 1200);
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={!isLoading ? onClose : undefined}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden animate-in zoom-in-95 fade-in duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="relative px-6 py-5 border-b border-zinc-100">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-zinc-100">
                <Building2 className="h-5 w-5 text-zinc-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-zinc-900">Create Institute Account</h2>
                <p className="text-sm text-zinc-500">
                  {phase === "select"
                    ? "Search and select an institute"
                    : "Enter login credentials"}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              disabled={isLoading}
              className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 rounded-xl transition-all duration-200 disabled:opacity-50"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Content */}
          <div className="overflow-y-auto max-h-[calc(90vh-180px)]">
            <div className="p-6 space-y-5">
              {/* Status messages */}
              {error && (
                <div className="flex items-center gap-3 px-4 py-3 bg-zinc-100 border border-zinc-200 text-zinc-800 rounded-xl animate-in slide-in-from-top-2 duration-200">
                  <AlertCircle className="h-5 w-5 text-zinc-600 flex-shrink-0" />
                  <p className="text-sm font-medium">{error}</p>
                </div>
              )}
              {success && (
                <div className="flex items-center gap-3 px-4 py-3 bg-zinc-900 text-white rounded-xl animate-in slide-in-from-top-2 duration-200">
                  <Check className="h-5 w-5 flex-shrink-0" />
                  <p className="text-sm font-medium">{success}</p>
                </div>
              )}

              {/* Phase 1: Select Institute */}
              {phase === "select" && (
                <div className="space-y-4" ref={searchRef}>
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-zinc-900">
                      Search Institute
                    </label>
                    <div className="relative">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Type to search institutes..."
                        autoFocus
                        className="w-full pl-11 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 transition-all duration-200"
                      />
                      {isSearching && (
                        <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 animate-spin" />
                      )}
                    </div>
                  </div>

                  {/* Search Results */}
                  {searchQuery.length >= 2 && (
                    <div className="border border-zinc-200 rounded-xl overflow-hidden max-h-72 overflow-y-auto">
                      {searchResults.length > 0 ? (
                        searchResults.map((institute) => (
                          <button
                            key={institute.id}
                            type="button"
                            onClick={() => handleSelectInstitute(institute)}
                            disabled={institute.hasAccount}
                            className="w-full px-4 py-3 text-left hover:bg-zinc-50 flex items-center gap-3 border-b border-zinc-100 last:border-b-0 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Building2 className="h-4 w-4 text-zinc-400 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-zinc-900 truncate">
                                {institute.name}
                              </p>
                              <p className="text-xs text-zinc-500 truncate">
                                {[institute.city, institute.countryCode, institute.type]
                                  .filter(Boolean)
                                  .join(" \u00b7 ")}
                              </p>
                            </div>
                            {institute.hasAccount && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700 flex-shrink-0">
                                Account exists
                              </span>
                            )}
                          </button>
                        ))
                      ) : !isSearching ? (
                        <div className="px-4 py-6 text-sm text-zinc-500 text-center">
                          No institutes found
                        </div>
                      ) : null}
                    </div>
                  )}

                  {searchQuery.length < 2 && searchQuery.length > 0 && (
                    <p className="text-xs text-zinc-500 text-center">
                      Type at least 2 characters to search
                    </p>
                  )}
                </div>
              )}

              {/* Phase 2: Enter Credentials */}
              {phase === "credentials" && selectedInstitute && (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Selected Institute */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-zinc-900">
                      Selected Institute
                    </label>
                    <div className="flex items-center gap-3 px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl">
                      <Building2 className="h-4 w-4 text-zinc-500 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-zinc-900 truncate">
                          {selectedInstitute.name}
                        </p>
                        <p className="text-xs text-zinc-500 truncate">
                          {[selectedInstitute.city, selectedInstitute.countryCode]
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleBack}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-zinc-600 hover:text-zinc-800 hover:bg-zinc-200 rounded-lg transition-colors"
                      >
                        <ArrowLeft className="h-3 w-3" />
                        Change
                      </button>
                    </div>
                  </div>

                  <div className="h-px bg-zinc-100" />

                  {/* Email */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-zinc-900">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="institute@example.com"
                        required
                        className="w-full pl-11 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 transition-all duration-200"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-zinc-900">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                      <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimum 8 characters"
                        required
                        className="w-full pl-11 pr-11 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 transition-all duration-200"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-600 transition-colors"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-zinc-900">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Repeat password"
                        required
                        className={`w-full pl-11 pr-11 py-3 bg-zinc-50 border rounded-xl text-sm placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-zinc-900/10 transition-all duration-200 ${
                          confirmPassword && password && confirmPassword !== password
                            ? "border-zinc-400 focus:border-zinc-400"
                            : "border-zinc-200 focus:border-zinc-300"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-600 transition-colors"
                      >
                        {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {confirmPassword && password && confirmPassword !== password && (
                      <p className="text-xs text-zinc-600">Passwords do not match</p>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="pt-2 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={onClose}
                      disabled={isLoading}
                      className="px-5 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 rounded-xl transition-colors duration-200 disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isLoading || !email || !password || !confirmPassword}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-zinc-900 hover:bg-zinc-800 active:bg-zinc-950 text-white text-sm font-medium rounded-xl shadow-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Creating...
                        </>
                      ) : (
                        <>
                          <Check className="h-4 w-4" />
                          Create Account
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
