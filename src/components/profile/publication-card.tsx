"use client";

import { useState } from "react";
import { ExternalLink, Quote, Unlock, ChevronDown, ChevronUp, Calendar, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

interface Topic {
  name: string;
  field: string;
  score: number;
}

interface PublicationCardProps {
  title: string;
  doi: string | null;
  publicationYear: number | null;
  journalName: string | null;
  type: string | null;
  citedByCount: number;
  isOpenAccess: boolean;
  oaUrl: string | null;
  topics: Topic[];
  abstract: string | null;
  compact?: boolean;
}

export function PublicationCard({
  title,
  doi,
  publicationYear,
  journalName,
  type,
  citedByCount,
  isOpenAccess,
  oaUrl,
  topics,
  abstract,
  compact = false,
}: PublicationCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const doiUrl = doi ? `https://doi.org/${doi}` : null;
  const linkUrl = oaUrl || doiUrl;

  return (
    <div
      className={cn(
        "group bg-white border border-zinc-200/80 rounded-xl overflow-hidden transition-all duration-200 hover:border-zinc-300 hover:shadow-md",
        compact && "rounded-lg"
      )}
    >
      <div className={cn("p-5", compact && "p-4")}>
        {/* Header row with title and link */}
        <div className="flex items-start gap-3">
          <div className="flex-1 min-w-0">
            {/* Title */}
            <h3
              className={cn(
                "font-semibold text-zinc-900 leading-snug",
                compact ? "text-sm" : "text-base"
              )}
            >
              {linkUrl ? (
                <a
                  href={linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-zinc-600 transition-colors"
                >
                  {title}
                </a>
              ) : (
                title
              )}
            </h3>

            {/* Meta info row */}
            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2">
              {publicationYear && (
                <span className="flex items-center gap-1.5 text-sm text-zinc-500">
                  <Calendar className="h-3.5 w-3.5" />
                  {publicationYear}
                </span>
              )}
              {journalName && (
                <span className="flex items-center gap-1.5 text-sm text-zinc-500">
                  <BookOpen className="h-3.5 w-3.5 flex-shrink-0" />
                  <span className="truncate max-w-[250px]">{journalName}</span>
                </span>
              )}
              {type && (
                <span className="inline-flex px-2.5 py-1 bg-zinc-100 rounded-md text-xs font-medium text-zinc-600 capitalize">
                  {type.replace(/-/g, " ")}
                </span>
              )}
            </div>
          </div>

          {/* External link button */}
          {linkUrl && (
            <a
              href={linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-shrink-0 p-2 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 transition-all duration-200"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>

        {/* Abstract (expandable) */}
        {!compact && abstract && (
          <div className="mt-4">
            <p
              className={cn(
                "text-sm text-zinc-600 leading-relaxed",
                !isExpanded && "line-clamp-2"
              )}
            >
              {abstract}
            </p>
            {abstract.length > 200 && (
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="mt-2 flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-700 transition-colors"
              >
                {isExpanded ? (
                  <>
                    Show less
                    <ChevronUp className="h-3.5 w-3.5" />
                  </>
                ) : (
                  <>
                    Show more
                    <ChevronDown className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            )}
          </div>
        )}

        {/* Topics */}
        {topics.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {topics.slice(0, compact ? 2 : 4).map((topic, i) => (
              <span
                key={i}
                className="px-2.5 py-1 bg-zinc-50 border border-zinc-100 text-zinc-600 text-xs font-medium rounded-lg"
              >
                {topic.name}
              </span>
            ))}
            {topics.length > (compact ? 2 : 4) && (
              <span className="px-2.5 py-1 bg-zinc-50 border border-zinc-100 text-zinc-400 text-xs font-medium rounded-lg">
                +{topics.length - (compact ? 2 : 4)} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* Footer with citations and badges */}
      <div className="px-5 py-3 bg-zinc-50/70 border-t border-zinc-100 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* Citations */}
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-md bg-white border border-zinc-200">
              <Quote className="h-3.5 w-3.5 text-zinc-500" />
            </div>
            <div>
              <span className="text-sm font-semibold text-zinc-900">
                {citedByCount.toLocaleString()}
              </span>
              <span className="ml-1 text-xs text-zinc-500">citations</span>
            </div>
          </div>
        </div>

        {/* Badges */}
        <div className="flex items-center gap-2">
          {isOpenAccess && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-zinc-200 rounded-lg text-xs font-medium text-zinc-600">
              <Unlock className="h-3.5 w-3.5" />
              Open Access
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
