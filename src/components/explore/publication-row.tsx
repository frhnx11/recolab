import Link from "next/link";
import { Building2, FileText, ArrowRight } from "lucide-react";

interface PublicationRowProps {
  id: string;
  title: string;
  doi: string | null;
  publicationYear: number | null;
  journalName: string | null;
  type: string | null;
  citedByCount: number;
  isOpenAccess: boolean;
  oaUrl: string | null;
  authorName: string | null;
  authorInstitution: string | null;
  researcherProfileId: string;
}

export function PublicationRow({
  title,
  doi,
  publicationYear,
  journalName,
  oaUrl,
  authorName,
  authorInstitution,
  researcherProfileId,
}: PublicationRowProps) {
  const titleUrl = oaUrl || (doi ? `https://doi.org/${doi}` : null);

  return (
    <div className="group flex items-center gap-4 px-5 py-5 rounded-xl hover:bg-zinc-50 transition-all duration-200">
      {/* Icon */}
      <div className="h-14 w-14 rounded-full bg-gradient-to-br from-zinc-800 to-zinc-600 flex items-center justify-center flex-shrink-0 ring-2 ring-white shadow-sm">
        <FileText className="h-6 w-6 text-white" />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        {titleUrl ? (
          <a
            href={titleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-base font-semibold text-zinc-900 truncate block group-hover:text-zinc-700 transition-colors hover:underline"
          >
            {title}
          </a>
        ) : (
          <p className="text-base font-semibold text-zinc-900 truncate group-hover:text-zinc-700 transition-colors">
            {title}
          </p>
        )}
        <div className="flex items-center gap-3 mt-1">
          {authorName && (
            <Link
              href={`/dashboard/researchers/${researcherProfileId}`}
              className="text-sm text-zinc-500 truncate hover:text-zinc-700 transition-colors"
            >
              {authorName}
            </Link>
          )}
          {authorName && authorInstitution && (
            <span className="text-zinc-300 text-sm">|</span>
          )}
          {authorInstitution && (
            <span className="inline-flex items-center gap-1 text-sm text-zinc-400 truncate">
              <Building2 className="h-3.5 w-3.5 flex-shrink-0" />
              {authorInstitution}
            </span>
          )}
        </div>
        {(journalName || publicationYear) && (
          <p className="text-xs text-zinc-400 mt-1 truncate">
            {[journalName, publicationYear].filter(Boolean).join(" · ")}
          </p>
        )}
      </div>

      {/* Arrow */}
      <Link href={`/dashboard/researchers/${researcherProfileId}`}>
        <ArrowRight className="h-4 w-4 text-zinc-300 group-hover:text-zinc-500 group-hover:translate-x-0.5 transition-all duration-200 flex-shrink-0" />
      </Link>
    </div>
  );
}
