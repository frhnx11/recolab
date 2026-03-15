import Link from "next/link";
import { Building2, FileText, Quote, ArrowRight } from "lucide-react";

interface ProfessorRowProps {
  id: string;
  name: string;
  image?: string | null;
  institution?: string | null;
  department?: string | null;
  matchingTopic?: string | null;
  worksCount?: number;
  citedByCount?: number;
}

export function ProfessorRow({
  id,
  name,
  image,
  institution,
  department,
  matchingTopic,
  worksCount,
  citedByCount,
}: ProfessorRowProps) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <Link
      href={`/dashboard/researchers/${id}`}
      className="group flex items-center gap-4 px-5 py-5 rounded-xl hover:bg-zinc-50 transition-all duration-200"
    >
      {/* Avatar */}
      <div className="h-14 w-14 rounded-full bg-gradient-to-br from-zinc-800 to-zinc-600 flex items-center justify-center flex-shrink-0 overflow-hidden ring-2 ring-white shadow-sm">
        {image ? (
          <img
            src={image}
            alt={name}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="text-base font-semibold text-white">{initials}</span>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-base font-semibold text-zinc-900 truncate group-hover:text-zinc-700 transition-colors">
          {name}
        </p>
        <div className="flex items-center gap-3 mt-1">
          {institution && (
            <span className="inline-flex items-center gap-1 text-sm text-zinc-500 truncate">
              <Building2 className="h-3.5 w-3.5 flex-shrink-0" />
              {institution}
            </span>
          )}
          {department && institution && (
            <span className="text-zinc-300 text-sm">|</span>
          )}
          {department && (
            <span className="text-sm text-zinc-400 truncate">
              {department}
            </span>
          )}
        </div>
        {matchingTopic && (
          <span className="inline-flex items-center mt-2 px-2.5 py-1 rounded-md bg-zinc-100 text-xs text-zinc-600">
            Shared: {matchingTopic}
          </span>
        )}
      </div>

      {/* Stats */}
      {(worksCount !== undefined || citedByCount !== undefined) && (
        <div className="hidden sm:flex items-center gap-5 flex-shrink-0">
          {worksCount !== undefined && (
            <div className="text-right">
              <p className="text-base font-semibold text-zinc-900 tabular-nums">
                {worksCount.toLocaleString()}
              </p>
              <p className="text-[11px] uppercase tracking-wider text-zinc-400 font-medium">Works</p>
            </div>
          )}
          {citedByCount !== undefined && (
            <div className="text-right">
              <p className="text-base font-semibold text-zinc-900 tabular-nums">
                {citedByCount.toLocaleString()}
              </p>
              <p className="text-[11px] uppercase tracking-wider text-zinc-400 font-medium">Cited</p>
            </div>
          )}
        </div>
      )}

      {/* Arrow */}
      <ArrowRight className="h-4 w-4 text-zinc-300 group-hover:text-zinc-500 group-hover:translate-x-0.5 transition-all duration-200 flex-shrink-0" />
    </Link>
  );
}
