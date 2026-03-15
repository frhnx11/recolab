"use client";

import { Calendar, DollarSign } from "lucide-react";
import { cn } from "@/lib/utils";

interface Collaborator {
  id: string;
  role: string;
  researcher: {
    id: string;
    user: { name: string | null; image: string | null };
  };
}

export interface ProjectData {
  id: string;
  title: string;
  description: string | null;
  status: string;
  startDate: string | null;
  endDate: string | null;
  fundingSource: string | null;
  fundingAmount: number | null;
  fundingCurrency: string | null;
  repositoryUrl: string | null;
  paperUrl: string | null;
  websiteUrl: string | null;
  tags: string[];
  collaborators: Collaborator[];
  createdById: string;
}

interface ProjectCardProps {
  project: ProjectData;
  onClick: () => void;
}

const statusConfig: Record<string, { label: string; className: string }> = {
  PLANNING: { label: "Planning", className: "bg-blue-50 text-blue-700 border-blue-200" },
  ACTIVE: { label: "Active", className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  COMPLETED: { label: "Completed", className: "bg-zinc-100 text-zinc-700 border-zinc-200" },
  ON_HOLD: { label: "On Hold", className: "bg-amber-50 text-amber-700 border-amber-200" },
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

export function ProjectCard({ project, onClick }: ProjectCardProps) {
  const status = statusConfig[project.status] || statusConfig.PLANNING;

  return (
    <button
      type="button"
      onClick={onClick}
      className="aspect-square bg-white border border-zinc-200 rounded-2xl p-5 hover:shadow-md hover:border-zinc-300 transition-all duration-200 text-left flex flex-col cursor-pointer"
    >
      {/* Status badge */}
      <div className="mb-3">
        <span
          className={cn(
            "inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium border",
            status.className
          )}
        >
          {status.label}
        </span>
      </div>

      {/* Title */}
      <h3 className="text-base font-semibold text-zinc-900 line-clamp-2 mb-2">
        {project.title}
      </h3>

      {/* Description */}
      {project.description && (
        <p className="text-sm text-zinc-500 line-clamp-2 mb-auto">
          {project.description}
        </p>
      )}
      {!project.description && <div className="mb-auto" />}

      {/* Bottom section */}
      <div className="mt-4 space-y-3">
        {/* Date range */}
        {(project.startDate || project.endDate) && (
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <Calendar className="h-3.5 w-3.5 flex-shrink-0" />
            <span>
              {project.startDate ? formatDate(project.startDate) : "TBD"}
              {" — "}
              {project.endDate ? formatDate(project.endDate) : "Ongoing"}
            </span>
          </div>
        )}

        {/* Funding */}
        {project.fundingSource && (
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <DollarSign className="h-3.5 w-3.5 flex-shrink-0" />
            <span className="truncate">{project.fundingSource}</span>
          </div>
        )}

        {/* Tags */}
        {project.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {project.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center px-2 py-0.5 rounded-md bg-zinc-100 text-[11px] text-zinc-600"
              >
                {tag}
              </span>
            ))}
            {project.tags.length > 3 && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-zinc-100 text-[11px] text-zinc-500">
                +{project.tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Collaborator avatars */}
        {project.collaborators.length > 0 && (
          <div className="flex items-center gap-2 pt-1 border-t border-zinc-100">
            <div className="flex -space-x-1.5">
              {project.collaborators.slice(0, 4).map((collab) => (
                <div
                  key={collab.id}
                  title={collab.researcher.user.name || "Collaborator"}
                  className="h-6 w-6 rounded-full border-2 border-white bg-zinc-200 flex items-center justify-center overflow-hidden"
                >
                  {collab.researcher.user.image ? (
                    <img
                      src={collab.researcher.user.image}
                      alt={collab.researcher.user.name || ""}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-[9px] font-medium text-zinc-600">
                      {(collab.researcher.user.name || "?")[0].toUpperCase()}
                    </span>
                  )}
                </div>
              ))}
              {project.collaborators.length > 4 && (
                <div className="h-6 w-6 rounded-full border-2 border-white bg-zinc-100 flex items-center justify-center">
                  <span className="text-[9px] font-medium text-zinc-500">
                    +{project.collaborators.length - 4}
                  </span>
                </div>
              )}
            </div>
            <span className="text-[11px] text-zinc-400">
              {project.collaborators.length}
            </span>
          </div>
        )}
      </div>
    </button>
  );
}
