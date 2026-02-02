"use client";

import { useState, useMemo } from "react";
import { Search, ChevronLeft, ChevronRight, FileText, SlidersHorizontal } from "lucide-react";
import { PublicationCard } from "./publication-card";
import { cn } from "@/lib/utils";

interface Topic {
  name: string;
  field: string;
  score: number;
}

interface Publication {
  id: string;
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
}

interface PublicationsTabProps {
  publications: Publication[];
}

const ITEMS_PER_PAGE = 10;

type SortOption = "citations" | "year" | "title";

export function PublicationsTab({ publications }: PublicationsTabProps) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState<SortOption>("citations");

  const filteredAndSortedPublications = useMemo(() => {
    let result = [...publications];

    // Filter
    if (search.trim()) {
      const query = search.toLowerCase();
      result = result.filter(
        (pub) =>
          pub.title.toLowerCase().includes(query) ||
          pub.journalName?.toLowerCase().includes(query) ||
          pub.topics.some((t) => t.name.toLowerCase().includes(query))
      );
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case "citations":
          return b.citedByCount - a.citedByCount;
        case "year":
          return (b.publicationYear || 0) - (a.publicationYear || 0);
        case "title":
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

    return result;
  }, [publications, search, sortBy]);

  const totalPages = Math.ceil(filteredAndSortedPublications.length / ITEMS_PER_PAGE);
  const paginatedPublications = filteredAndSortedPublications.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE
  );

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const sortOptions: { value: SortOption; label: string }[] = [
    { value: "citations", label: "Most Cited" },
    { value: "year", label: "Most Recent" },
    { value: "title", label: "Title A-Z" },
  ];

  return (
    <div className="space-y-6">
      {/* Search and sort controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search bar */}
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Search by title, journal, or topic..."
            value={search}
            onChange={handleSearch}
            className="w-full pl-11 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 transition-all duration-200"
          />
        </div>

        {/* Sort dropdown */}
        <div className="relative">
          <div className="flex items-center gap-2 px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl">
            <SlidersHorizontal className="h-4 w-4 text-zinc-500" />
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as SortOption);
                setPage(1);
              }}
              className="bg-transparent text-sm font-medium text-zinc-700 focus:outline-none cursor-pointer pr-2"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-500">
          Showing{" "}
          <span className="font-medium text-zinc-700">
            {(page - 1) * ITEMS_PER_PAGE + 1}-
            {Math.min(page * ITEMS_PER_PAGE, filteredAndSortedPublications.length)}
          </span>{" "}
          of{" "}
          <span className="font-medium text-zinc-700">
            {filteredAndSortedPublications.length}
          </span>{" "}
          publications
        </p>
      </div>

      {/* Publications list */}
      {paginatedPublications.length > 0 ? (
        <div className="space-y-4">
          {paginatedPublications.map((pub) => (
            <PublicationCard
              key={pub.id}
              title={pub.title}
              doi={pub.doi}
              publicationYear={pub.publicationYear}
              journalName={pub.journalName}
              type={pub.type}
              citedByCount={pub.citedByCount}
              isOpenAccess={pub.isOpenAccess}
              oaUrl={pub.oaUrl}
              topics={pub.topics as Topic[]}
              abstract={pub.abstract}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-zinc-100 mb-4">
            <FileText className="h-8 w-8 text-zinc-400" />
          </div>
          <p className="text-zinc-500 font-medium">No publications found</p>
          <p className="text-zinc-400 text-sm mt-1">
            {search ? "Try adjusting your search terms" : "Publications will appear here once imported"}
          </p>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-2.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 hover:border-zinc-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:border-zinc-200 transition-all duration-200"
          >
            <ChevronLeft className="h-4 w-4 text-zinc-600" />
          </button>

          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum: number;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (page <= 3) {
                pageNum = i + 1;
              } else if (page >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = page - 2 + i;
              }

              return (
                <button
                  key={pageNum}
                  onClick={() => setPage(pageNum)}
                  className={cn(
                    "w-10 h-10 rounded-xl text-sm font-medium transition-all duration-200",
                    page === pageNum
                      ? "bg-zinc-900 text-white shadow-sm"
                      : "bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50 hover:border-zinc-300"
                  )}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="p-2.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 hover:border-zinc-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:border-zinc-200 transition-all duration-200"
          >
            <ChevronRight className="h-4 w-4 text-zinc-600" />
          </button>
        </div>
      )}
    </div>
  );
}
