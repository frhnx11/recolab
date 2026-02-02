"use client";

import { useState, useEffect, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { Building2 } from "lucide-react";

interface Affiliation {
  name: string;
  years: number[];
}

interface AuthorResult {
  id: string;
  openAlexId: string;
  name: string;
  institution: string | null;
  affiliations: Affiliation[];
  worksCount: number;
  citedByCount: number;
  orcid: string | null;
}

interface OpenAlexSearchProps {
  onSelect: (author: AuthorResult) => void;
  onSkip: () => void;
  defaultQuery?: string;
}

function getYearRange(years: number[]): string {
  if (!years || years.length === 0) return "";
  const sorted = [...years].sort((a, b) => b - a);
  const max = sorted[0];
  const min = sorted[sorted.length - 1];
  if (max === min) return `(${max})`;
  return `(${min}-${max})`;
}

export function OpenAlexSearch({ onSelect, onSkip, defaultQuery = "" }: OpenAlexSearchProps) {
  const [query, setQuery] = useState(defaultQuery);
  const [results, setResults] = useState<AuthorResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const search = useCallback(async (searchQuery: string) => {
    if (searchQuery.length < 2) {
      setResults([]);
      setHasSearched(false);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/openalex/search?q=${encodeURIComponent(searchQuery)}`
      );
      const data = await response.json();
      setResults(data.results || []);
      setHasSearched(true);
    } catch (error) {
      console.error("Search error:", error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      search(query);
    }, 400);

    return () => clearTimeout(timer);
  }, [query, search]);

  return (
    <div className="space-y-4">
      <div>
        <label className="mb-2 block text-sm font-medium text-zinc-900 dark:text-zinc-100">
          Search your name on OpenAlex
        </label>
        <div className="relative">
          <Input
            type="text"
            placeholder="Enter name or name + institution..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pr-10"
          />
          {isLoading && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <Spinner className="h-4 w-4 text-zinc-400" />
            </div>
          )}
        </div>
        <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          We'll import your publications and academic profile from OpenAlex
        </p>
      </div>

      {/* Results */}
      {results.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Select your profile:
          </p>
          <div className="max-h-96 space-y-2 overflow-y-auto">
            {results.map((author) => (
              <button
                key={author.id}
                type="button"
                onClick={() => onSelect(author)}
                className={cn(
                  "w-full rounded-lg border border-zinc-200 bg-white p-4 text-left",
                  "transition-all duration-200",
                  "hover:border-black hover:shadow-md",
                  "dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-white"
                )}
              >
                <div className="space-y-2">
                  {/* Name and stats row */}
                  <div className="flex items-start justify-between gap-4">
                    <p className="font-medium text-zinc-900 dark:text-zinc-100">
                      {author.name}
                    </p>
                    <div className="shrink-0 text-right text-xs text-zinc-500 dark:text-zinc-400">
                      <p>{author.worksCount} works</p>
                      <p>{author.citedByCount.toLocaleString()} citations</p>
                    </div>
                  </div>

                  {/* Affiliations */}
                  {author.affiliations && author.affiliations.length > 0 && (
                    <div className="space-y-1">
                      {author.affiliations.slice(0, 4).map((aff, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-1.5 text-sm"
                        >
                          <Building2 className="h-3.5 w-3.5 text-zinc-400 flex-shrink-0" />
                          <span className="text-zinc-600 dark:text-zinc-400 truncate">
                            {aff.name}
                          </span>
                          {aff.years && aff.years.length > 0 && (
                            <span className="text-xs text-zinc-400 dark:text-zinc-500 flex-shrink-0">
                              {getYearRange(aff.years)}
                            </span>
                          )}
                        </div>
                      ))}
                      {author.affiliations.length > 4 && (
                        <p className="text-xs text-zinc-400 dark:text-zinc-500 pl-5">
                          +{author.affiliations.length - 4} more
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* No results message */}
      {hasSearched && results.length === 0 && query.length >= 2 && (
        <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-4 text-center dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            No results found for "{query}"
          </p>
        </div>
      )}

      {/* Skip option */}
      <div className="pt-2 text-center">
        <button
          type="button"
          onClick={onSkip}
          className="text-sm text-zinc-500 underline-offset-4 hover:text-zinc-900 hover:underline dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          Can't find yourself? Continue without linking
        </button>
      </div>
    </div>
  );
}
