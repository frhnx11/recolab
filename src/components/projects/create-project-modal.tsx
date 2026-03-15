"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  X,
  Check,
  AlertCircle,
  Loader2,
  FolderKanban,
  Search,
  Plus,
  Pencil,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProjectData } from "./project-card";

interface Collaborator {
  id: string;
  name: string | null;
  image: string | null;
  institution: string | null;
}

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
  editProject?: ProjectData | null;
}

function toDateInputValue(dateStr: string | null): string {
  if (!dateStr) return "";
  try {
    return new Date(dateStr).toISOString().split("T")[0];
  } catch {
    return "";
  }
}

export function CreateProjectModal({
  isOpen,
  onClose,
  onCreated,
  editProject,
}: CreateProjectModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const collabSearchRef = useRef<HTMLDivElement>(null);

  const isEditMode = !!editProject;

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("PLANNING");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [fundingSource, setFundingSource] = useState("");
  const [fundingAmount, setFundingAmount] = useState("");
  const [fundingCurrency, setFundingCurrency] = useState("USD");
  const [repositoryUrl, setRepositoryUrl] = useState("");
  const [paperUrl, setPaperUrl] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");

  // Collaborator search
  const [selectedCollaborators, setSelectedCollaborators] = useState<Collaborator[]>([]);
  const [collabQuery, setCollabQuery] = useState("");
  const [collabResults, setCollabResults] = useState<Collaborator[]>([]);
  const [isSearchingCollabs, setIsSearchingCollabs] = useState(false);
  const [showCollabDropdown, setShowCollabDropdown] = useState(false);

  // Submit state
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reset / populate form when modal opens
  useEffect(() => {
    if (isOpen) {
      if (editProject) {
        setTitle(editProject.title);
        setDescription(editProject.description || "");
        setStatus(editProject.status);
        setStartDate(toDateInputValue(editProject.startDate));
        setEndDate(toDateInputValue(editProject.endDate));
        setFundingSource(editProject.fundingSource || "");
        setFundingAmount(editProject.fundingAmount?.toString() || "");
        setFundingCurrency(editProject.fundingCurrency || "USD");
        setRepositoryUrl(editProject.repositoryUrl || "");
        setPaperUrl(editProject.paperUrl || "");
        setWebsiteUrl(editProject.websiteUrl || "");
        setTags(editProject.tags || []);
        setTagInput("");
        // Map existing collaborators (exclude OWNER) to the search-result shape
        const collabs = editProject.collaborators
          .filter((c) => c.role !== "OWNER")
          .map((c) => ({
            id: c.researcher.id,
            name: c.researcher.user.name,
            image: c.researcher.user.image,
            institution: null as string | null,
          }));
        setSelectedCollaborators(collabs);
      } else {
        setTitle("");
        setDescription("");
        setStatus("PLANNING");
        setStartDate("");
        setEndDate("");
        setFundingSource("");
        setFundingAmount("");
        setFundingCurrency("USD");
        setRepositoryUrl("");
        setPaperUrl("");
        setWebsiteUrl("");
        setTags([]);
        setTagInput("");
        setSelectedCollaborators([]);
      }
      setCollabQuery("");
      setCollabResults([]);
      setShowCollabDropdown(false);
      setError(null);
    }
  }, [isOpen, editProject]);

  // Prevent body scroll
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

  // Close collab dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (collabSearchRef.current && !collabSearchRef.current.contains(e.target as Node)) {
        setShowCollabDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Search professors with debounce
  const searchCollaborators = useCallback(
    async (query: string) => {
      if (query.length < 2) {
        setCollabResults([]);
        return;
      }
      setIsSearchingCollabs(true);
      try {
        const res = await fetch(
          `/api/professors/search?q=${encodeURIComponent(query)}&limit=10`
        );
        if (res.ok) {
          const data = await res.json();
          const selectedIds = new Set(selectedCollaborators.map((c) => c.id));
          setCollabResults(
            data.professors.filter((p: Collaborator) => !selectedIds.has(p.id))
          );
        }
      } catch (err) {
        console.error("Collaborator search error:", err);
      } finally {
        setIsSearchingCollabs(false);
      }
    },
    [selectedCollaborators]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      if (collabQuery) {
        searchCollaborators(collabQuery);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [collabQuery, searchCollaborators]);

  const handleAddCollaborator = (collab: Collaborator) => {
    setSelectedCollaborators((prev) => [...prev, collab]);
    setCollabQuery("");
    setCollabResults([]);
    setShowCollabDropdown(false);
  };

  const handleRemoveCollaborator = (id: string) => {
    setSelectedCollaborators((prev) => prev.filter((c) => c.id !== id));
  };

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const tag = tagInput.trim();
      if (tag && !tags.includes(tag)) {
        setTags((prev) => [...prev, tag]);
      }
      setTagInput("");
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const payload = {
      title,
      description: description || undefined,
      status,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      fundingSource: fundingSource || undefined,
      fundingAmount: fundingAmount || undefined,
      fundingCurrency,
      repositoryUrl: repositoryUrl || undefined,
      paperUrl: paperUrl || undefined,
      websiteUrl: websiteUrl || undefined,
      tags,
      collaboratorIds: selectedCollaborators.map((c) => c.id),
    };

    try {
      const url = isEditMode ? `/api/projects/${editProject!.id}` : "/api/projects";
      const method = isEditMode ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || `Failed to ${isEditMode ? "update" : "create"} project`);
      }

      onCreated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  const inputClass =
    "w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 transition-all duration-200";

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={!isLoading ? onClose : undefined}
      />

      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          ref={modalRef}
          className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden animate-in zoom-in-95 fade-in duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="relative px-6 py-5 border-b border-zinc-100">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-zinc-100">
                {isEditMode ? (
                  <Pencil className="h-5 w-5 text-zinc-600" />
                ) : (
                  <FolderKanban className="h-5 w-5 text-zinc-600" />
                )}
              </div>
              <div>
                <h2 className="text-lg font-bold text-zinc-900">
                  {isEditMode ? "Edit Project" : "New Project"}
                </h2>
                <p className="text-sm text-zinc-500">
                  {isEditMode
                    ? "Update your research project details"
                    : "Create a new research project"}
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

          {/* Form */}
          <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[calc(90vh-180px)]">
            <div className="p-6 space-y-6">
              {/* Error */}
              {error && (
                <div className="flex items-center gap-3 px-4 py-3 bg-zinc-100 border border-zinc-200 text-zinc-800 rounded-xl animate-in slide-in-from-top-2 duration-200">
                  <AlertCircle className="h-5 w-5 text-zinc-600 flex-shrink-0" />
                  <p className="text-sm font-medium">{error}</p>
                </div>
              )}

              {/* Section 1: Basic Info */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-zinc-900">Basic Info</h3>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-zinc-700">
                    Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Project title"
                    required
                    className={inputClass}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-zinc-700">
                    Description
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Brief description of the project..."
                    rows={3}
                    className={cn(inputClass, "resize-none")}
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-zinc-700">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className={cn(inputClass, "appearance-none cursor-pointer")}
                  >
                    <option value="PLANNING">Planning</option>
                    <option value="ACTIVE">Active</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="ON_HOLD">On Hold</option>
                  </select>
                </div>
              </div>

              <div className="h-px bg-zinc-100" />

              {/* Section 2: Timeline */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-zinc-900">Timeline</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-zinc-700">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-zinc-700">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <div className="h-px bg-zinc-100" />

              {/* Section 3: Collaborators */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-zinc-900">
                  Collaborators
                </h3>

                {selectedCollaborators.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {selectedCollaborators.map((collab) => (
                      <div
                        key={collab.id}
                        className="inline-flex items-center gap-2 px-3 py-1.5 bg-zinc-100 rounded-lg"
                      >
                        <div className="h-5 w-5 rounded-full bg-zinc-300 flex items-center justify-center overflow-hidden">
                          {collab.image ? (
                            <img
                              src={collab.image}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="text-[9px] font-medium text-zinc-600">
                              {(collab.name || "?")[0].toUpperCase()}
                            </span>
                          )}
                        </div>
                        <span className="text-sm text-zinc-700">
                          {collab.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveCollaborator(collab.id)}
                          className="p-0.5 text-zinc-400 hover:text-zinc-600 transition-colors"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div ref={collabSearchRef} className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                  <input
                    type="text"
                    value={collabQuery}
                    onChange={(e) => {
                      setCollabQuery(e.target.value);
                      setShowCollabDropdown(true);
                    }}
                    onFocus={() => setShowCollabDropdown(true)}
                    placeholder="Search researchers to add..."
                    className={cn(inputClass, "pl-11")}
                  />
                  {isSearchingCollabs && (
                    <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 animate-spin" />
                  )}

                  {showCollabDropdown &&
                    (collabResults.length > 0 || collabQuery.length >= 2) && (
                      <div className="absolute z-10 mt-2 w-full bg-white border border-zinc-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                        {collabResults.length > 0 ? (
                          collabResults.map((prof) => (
                            <button
                              key={prof.id}
                              type="button"
                              onClick={() => handleAddCollaborator(prof)}
                              className="w-full px-4 py-3 text-left hover:bg-zinc-50 flex items-center gap-3 border-b border-zinc-100 last:border-b-0 transition-colors"
                            >
                              <div className="h-8 w-8 rounded-full bg-zinc-200 flex items-center justify-center overflow-hidden flex-shrink-0">
                                {prof.image ? (
                                  <img
                                    src={prof.image}
                                    alt=""
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <span className="text-xs font-medium text-zinc-600">
                                    {(prof.name || "?")[0].toUpperCase()}
                                  </span>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-zinc-900 truncate">
                                  {prof.name}
                                </p>
                                {prof.institution && (
                                  <p className="text-xs text-zinc-500 truncate">
                                    {prof.institution}
                                  </p>
                                )}
                              </div>
                              <Plus className="h-4 w-4 text-zinc-400" />
                            </button>
                          ))
                        ) : (
                          <div className="px-4 py-3 text-sm text-zinc-500 text-center">
                            No researchers found
                          </div>
                        )}
                      </div>
                    )}
                </div>
              </div>

              <div className="h-px bg-zinc-100" />

              {/* Section 4: Funding */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-zinc-900">Funding</h3>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-zinc-700">
                    Source
                  </label>
                  <input
                    type="text"
                    value={fundingSource}
                    onChange={(e) => setFundingSource(e.target.value)}
                    placeholder="e.g. NSF, NIH, internal grant..."
                    className={inputClass}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-zinc-700">
                      Amount
                    </label>
                    <input
                      type="number"
                      value={fundingAmount}
                      onChange={(e) => setFundingAmount(e.target.value)}
                      placeholder="0"
                      min="0"
                      className={inputClass}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-zinc-700">
                      Currency
                    </label>
                    <select
                      value={fundingCurrency}
                      onChange={(e) => setFundingCurrency(e.target.value)}
                      className={cn(inputClass, "appearance-none cursor-pointer")}
                    >
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                      <option value="GBP">GBP</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="h-px bg-zinc-100" />

              {/* Section 5: Links */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-zinc-900">Links</h3>
                <div className="space-y-3">
                  <input
                    type="url"
                    value={repositoryUrl}
                    onChange={(e) => setRepositoryUrl(e.target.value)}
                    placeholder="Repository URL (e.g. GitHub)"
                    className={inputClass}
                  />
                  <input
                    type="url"
                    value={paperUrl}
                    onChange={(e) => setPaperUrl(e.target.value)}
                    placeholder="Paper URL"
                    className={inputClass}
                  />
                  <input
                    type="url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="Project website URL"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="h-px bg-zinc-100" />

              {/* Section 6: Tags */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-zinc-900">Tags</h3>

                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <div
                        key={tag}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-zinc-100 rounded-lg"
                      >
                        <span className="text-sm text-zinc-700">{tag}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(tag)}
                          className="p-0.5 text-zinc-400 hover:text-zinc-600 transition-colors"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleAddTag}
                  placeholder="Type a tag and press Enter..."
                  className={inputClass}
                />
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-zinc-50/80 border-t border-zinc-100 flex items-center justify-end gap-3">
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
                disabled={isLoading || !title.trim()}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-zinc-900 hover:bg-zinc-800 active:bg-zinc-950 text-white text-sm font-medium rounded-xl shadow-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {isEditMode ? "Saving..." : "Creating..."}
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" />
                    {isEditMode ? "Save Changes" : "Create Project"}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
