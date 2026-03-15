import Link from "next/link";
import { Building2, GraduationCap, ArrowRight } from "lucide-react";

interface StudentRowProps {
  id: string;
  name: string;
  image?: string | null;
  institution?: string | null;
  department?: string | null;
  degree?: string | null;
  major?: string | null;
  matchingInterest?: string | null;
}

export function StudentRow({
  id,
  name,
  image,
  institution,
  department,
  degree,
  major,
  matchingInterest,
}: StudentRowProps) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <Link
      href={`/dashboard/students/${id}`}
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
        {matchingInterest && (
          <span className="inline-flex items-center mt-2 px-2.5 py-1 rounded-md bg-zinc-100 text-xs text-zinc-600">
            Shared: {matchingInterest}
          </span>
        )}
      </div>

      {/* Degree + Major */}
      {(degree || major) && (
        <div className="hidden sm:flex items-center gap-2 flex-shrink-0">
          <GraduationCap className="h-4 w-4 text-zinc-400" />
          <div className="text-right">
            {degree && (
              <p className="text-sm font-medium text-zinc-700">{degree}</p>
            )}
            {major && (
              <p className="text-xs text-zinc-400">{major}</p>
            )}
          </div>
        </div>
      )}

      {/* Arrow */}
      <ArrowRight className="h-4 w-4 text-zinc-300 group-hover:text-zinc-500 group-hover:translate-x-0.5 transition-all duration-200 flex-shrink-0" />
    </Link>
  );
}
