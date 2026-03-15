"use client";

import { useEffect } from "react";
import {
  X,
  Calendar,
  DollarSign,
  GitBranch,
  FileText,
  Globe,
  Pencil,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProjectData } from "./project-card";

interface ProjectDetailModalProps {
  project: ProjectData;
  isOpen: boolean;
  onClose: () => void;
  onEdit: () => void;
  isOwner: boolean;
}

const statusConfig: Record<string, { label: string; className: string }> = {
  PLANNING: { label: "Planning", className: "bg-blue-50 text-blue-700 border-blue-200" },
  ACTIVE: { label: "Active", className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  COMPLETED: { label: "Completed", className: "bg-zinc-100 text-zinc-700 border-zinc-200" },
  ON_HOLD: { label: "On Hold", className: "bg-amber-50 text-amber-700 border-amber-200" },
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function ProjectDetailModal({
  project,
  isOpen,
  onClose,
  onEdit,
  isOwner,
}: ProjectDetailModalProps) {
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
      if (e.key === "Escape" && isOpen) onClose();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const status = statusConfig[project.status] || statusConfig.PLANNING;

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      />

      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden animate-in zoom-in-95 fade-in duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="relative px-6 py-5 border-b border-zinc-100">
            <div className="flex items-start justify-between gap-4 pr-20">
              <div className="space-y-2">
                <span
                  className={cn(
                    "inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium border",
                    status.className
                  )}
                >
                  {status.label}
                </span>
                <h2 className="text-xl font-bold text-zinc-900">
                  {project.title}
                </h2>
              </div>
            </div>
            <div className="absolute top-4 right-4 flex items-center gap-2">
              {isOwner && (
                <button
                  onClick={onEdit}
                  className="p-2 text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 rounded-xl transition-all duration-200"
                  title="Edit project"
                >
                  <Pencil className="h-5 w-5" />
                </button>
              )}
              <button
                onClick={onClose}
                className="p-2 text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 rounded-xl transition-all duration-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="overflow-y-auto max-h-[calc(90vh-100px)] p-6 space-y-6">
            {/* Description */}
            {project.description && (
              <div>
                <h3 className="text-sm font-semibold text-zinc-900 mb-2">
                  Description
                </h3>
                <p className="text-sm text-zinc-600 whitespace-pre-wrap">
                  {project.description}
                </p>
              </div>
            )}

            {/* Timeline */}
            {(project.startDate || project.endDate) && (
              <div>
                <h3 className="text-sm font-semibold text-zinc-900 mb-2">
                  Timeline
                </h3>
                <div className="flex items-center gap-2 text-sm text-zinc-600">
                  <Calendar className="h-4 w-4 text-zinc-400 flex-shrink-0" />
                  <span>
                    {project.startDate ? formatDate(project.startDate) : "TBD"}
                    {" — "}
                    {project.endDate ? formatDate(project.endDate) : "Ongoing"}
                  </span>
                </div>
              </div>
            )}

            {/* Collaborators */}
            {project.collaborators.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-zinc-900 mb-3">
                  Collaborators ({project.collaborators.length})
                </h3>
                <div className="space-y-2">
                  {project.collaborators.map((collab) => (
                    <div
                      key={collab.id}
                      className="flex items-center gap-3 px-3 py-2 rounded-xl bg-zinc-50"
                    >
                      <div className="h-8 w-8 rounded-full bg-zinc-200 flex items-center justify-center overflow-hidden flex-shrink-0">
                        {collab.researcher.user.image ? (
                          <img
                            src={collab.researcher.user.image}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="text-xs font-medium text-zinc-600">
                            {(collab.researcher.user.name || "?")[0].toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-zinc-900 truncate">
                          {collab.researcher.user.name || "Unknown"}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "text-[11px] font-medium px-2 py-0.5 rounded-md",
                          collab.role === "OWNER"
                            ? "bg-zinc-900 text-white"
                            : "bg-zinc-200 text-zinc-600"
                        )}
                      >
                        {collab.role === "OWNER" ? "Owner" : "Collaborator"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Funding */}
            {project.fundingSource && (
              <div>
                <h3 className="text-sm font-semibold text-zinc-900 mb-2">
                  Funding
                </h3>
                <div className="flex items-center gap-2 text-sm text-zinc-600">
                  <DollarSign className="h-4 w-4 text-zinc-400 flex-shrink-0" />
                  <span>
                    {project.fundingSource}
                    {project.fundingAmount && project.fundingCurrency
                      ? ` — ${formatCurrency(project.fundingAmount, project.fundingCurrency)}`
                      : ""}
                  </span>
                </div>
              </div>
            )}

            {/* Links */}
            {(project.repositoryUrl || project.paperUrl || project.websiteUrl) && (
              <div>
                <h3 className="text-sm font-semibold text-zinc-900 mb-3">
                  Links
                </h3>
                <div className="space-y-2">
                  {project.repositoryUrl && (
                    <a
                      href={project.repositoryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-zinc-50 hover:bg-zinc-100 transition-colors text-sm text-zinc-700 group"
                    >
                      <GitBranch className="h-4 w-4 text-zinc-400 flex-shrink-0" />
                      <span className="flex-1 truncate">{project.repositoryUrl}</span>
                      <ExternalLink className="h-3.5 w-3.5 text-zinc-300 group-hover:text-zinc-500 transition-colors" />
                    </a>
                  )}
                  {project.paperUrl && (
                    <a
                      href={project.paperUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-zinc-50 hover:bg-zinc-100 transition-colors text-sm text-zinc-700 group"
                    >
                      <FileText className="h-4 w-4 text-zinc-400 flex-shrink-0" />
                      <span className="flex-1 truncate">{project.paperUrl}</span>
                      <ExternalLink className="h-3.5 w-3.5 text-zinc-300 group-hover:text-zinc-500 transition-colors" />
                    </a>
                  )}
                  {project.websiteUrl && (
                    <a
                      href={project.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-zinc-50 hover:bg-zinc-100 transition-colors text-sm text-zinc-700 group"
                    >
                      <Globe className="h-4 w-4 text-zinc-400 flex-shrink-0" />
                      <span className="flex-1 truncate">{project.websiteUrl}</span>
                      <ExternalLink className="h-3.5 w-3.5 text-zinc-300 group-hover:text-zinc-500 transition-colors" />
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Tags */}
            {project.tags.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-zinc-900 mb-2">
                  Tags
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center px-2.5 py-1 rounded-lg bg-zinc-100 text-xs text-zinc-600"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
