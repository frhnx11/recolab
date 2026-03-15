"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Users, Building2, Loader2, BookOpen, Globe, X, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { ExploreFilters, type SelectedFilters } from "@/components/explore/explore-filters";

interface Professor {
  id: string;
  userId: string;
  name: string | null;
  email: string | null;
  image: string | null;
  institution: string | null;
  department: string | null;
  country: string | null;
  topics: { id: string; name: string }[];
  worksCount: number;
  citedByCount: number;
  status: string;
  createdAt: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface AdminProfessorsContentProps {
  countries: string[];
}

const BASE_PATH = "/dashboard/admin/professors";

function formatNumber(num: number): string {
  return num.toLocaleString();
}

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { bg: string; text: string; label: string }> = {
    ACTIVE: { bg: "bg-green-50", text: "text-green-700", label: "Active" },
    PENDING_VERIFICATION: { bg: "bg-yellow-50", text: "text-yellow-700", label: "Pending" },
    SUSPENDED: { bg: "bg-red-50", text: "text-red-700", label: "Suspended" },
    DEACTIVATED: { bg: "bg-red-50", text: "text-red-700", label: "Deactivated" },
  };
  const c = config[status] || { bg: "bg-zinc-50", text: "text-zinc-700", label: status };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${c.bg} ${c.text}`}>
      {c.label}
    </span>
  );
}

export function AdminProfessorsContent({ countries }: AdminProfessorsContentProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [professors, setProfessors] = useState<Professor[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedFilters, setSelectedFilters] = useState<SelectedFilters>({
    topics: [],
    institutes: [],
    countries: [],
  });

  const updateUrl = useCallback((updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    });
    const queryString = params.toString();
    router.push(`${BASE_PATH}${queryString ? `?${queryString}` : ""}`, { scroll: false });
  }, [router, searchParams]);

  const handleRemoveTopic = (topicId: string) => {
    const newTopics = selectedFilters.topics.filter((t) => t.id !== topicId);
    updateUrl({ topicIds: newTopics.map((t) => t.id).join(",") || null });
  };

  const handleRemoveInstitute = (instituteId: string) => {
    const newInstitutes = selectedFilters.institutes.filter((i) => i.id !== instituteId);
    updateUrl({ instituteIds: newInstitutes.map((i) => i.id).join(",") || null });
  };

  const handleRemoveCountry = (country: string) => {
    const newCountries = selectedFilters.countries.filter((c) => c !== country);
    updateUrl({ countries: newCountries.join(",") || null });
  };

  // Fetch data when search params change
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams();
        const q = searchParams.get("q");
        const topicIds = searchParams.get("topicIds");
        const instituteIds = searchParams.get("instituteIds");
        const countriesParam = searchParams.get("countries");
        const page = searchParams.get("page");

        if (q) params.set("q", q);
        if (topicIds) params.set("topicIds", topicIds);
        if (instituteIds) params.set("instituteIds", instituteIds);
        if (countriesParam) params.set("countries", countriesParam);
        if (page) params.set("page", page);

        const res = await fetch(`/api/admin/professors?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setProfessors(data.professors);
          setPagination(data.pagination);
        }
      } catch (err) {
        console.error("Failed to fetch professors:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [searchParams]);

  const handleFiltersChange = useCallback((filters: SelectedFilters) => {
    setSelectedFilters(filters);
  }, []);

  const goToPage = (page: number) => {
    updateUrl({ page: page > 1 ? String(page) : null });
  };

  const hasSelectedFilters =
    selectedFilters.topics.length > 0 ||
    selectedFilters.institutes.length > 0 ||
    selectedFilters.countries.length > 0;

  const currentPage = pagination?.page || 1;
  const showingFrom = pagination ? (currentPage - 1) * pagination.limit + 1 : 0;
  const showingTo = pagination ? Math.min(currentPage * pagination.limit, pagination.total) : 0;

  return (
    <div>
      {/* Header with Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Professors</h1>
          {pagination && (
            <p className="mt-1 text-zinc-500 text-sm">{pagination.total} total</p>
          )}
        </div>
        <ExploreFilters countries={countries} layout="header" activeTab="professors" basePath={BASE_PATH} />
      </div>

      {/* Filter Buttons */}
      <div className="mt-6">
        <ExploreFilters
          countries={countries}
          layout="filters"
          onFiltersChange={handleFiltersChange}
          basePath={BASE_PATH}
        />
      </div>

      {/* Selected Filter Chips */}
      {hasSelectedFilters && (
        <div className="mt-4 flex flex-wrap gap-2">
          {selectedFilters.topics.map((topic) => (
            <span
              key={topic.id}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 text-zinc-800 rounded-full text-sm"
            >
              <BookOpen className="h-3.5 w-3.5 text-zinc-500" />
              <span className="max-w-[150px] truncate">{topic.name}</span>
              <button
                onClick={() => handleRemoveTopic(topic.id)}
                className="p-0.5 hover:bg-zinc-200 rounded-full transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
          {selectedFilters.institutes.map((institute) => (
            <span
              key={institute.id}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 text-zinc-800 rounded-full text-sm"
            >
              <Building2 className="h-3.5 w-3.5 text-zinc-500" />
              <span className="max-w-[150px] truncate">{institute.name}</span>
              <button
                onClick={() => handleRemoveInstitute(institute.id)}
                className="p-0.5 hover:bg-zinc-200 rounded-full transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
          {selectedFilters.countries.map((country) => (
            <span
              key={country}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 text-zinc-800 rounded-full text-sm"
            >
              <Globe className="h-3.5 w-3.5 text-zinc-500" />
              <span>{country}</span>
              <button
                onClick={() => handleRemoveCountry(country)}
                className="p-0.5 hover:bg-zinc-200 rounded-full transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Results */}
      <div className="mt-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 text-zinc-400 animate-spin" />
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
            {professors.length > 0 ? (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-zinc-200/80 bg-zinc-50/80">
                        <th className="px-5 py-3 text-left text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          Professor
                        </th>
                        <th className="hidden lg:table-cell px-5 py-3 text-left text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          Institution
                        </th>
                        <th className="hidden md:table-cell px-5 py-3 text-left text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          Topics
                        </th>
                        <th className="hidden sm:table-cell px-5 py-3 text-right text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          Works
                        </th>
                        <th className="hidden sm:table-cell px-5 py-3 text-right text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          Citations
                        </th>
                        <th className="px-5 py-3 text-left text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="hidden lg:table-cell px-5 py-3 text-left text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          Joined
                        </th>
                        <th className="w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {professors.map((professor) => {
                        const pName = professor.name ?? "Unknown";
                        const initials = pName
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()
                          .slice(0, 2);

                        return (
                          <tr
                            key={professor.id}
                            className="group hover:bg-zinc-50/80 transition-colors"
                          >
                            <td className="px-5 py-3.5">
                              <Link
                                href={`/dashboard/researchers/${professor.id}`}
                                className="flex items-center gap-3"
                              >
                                <div className="h-9 w-9 rounded-full bg-gradient-to-br from-zinc-800 to-zinc-600 flex items-center justify-center flex-shrink-0 overflow-hidden ring-1 ring-zinc-200">
                                  {professor.image ? (
                                    <img
                                      src={professor.image}
                                      alt={pName}
                                      className="h-full w-full object-cover"
                                    />
                                  ) : (
                                    <span className="text-xs font-semibold text-white">
                                      {initials}
                                    </span>
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-zinc-900 truncate group-hover:text-zinc-700 transition-colors">
                                    {pName}
                                  </p>
                                  {professor.email && (
                                    <p className="text-xs text-zinc-500 truncate">
                                      {professor.email}
                                    </p>
                                  )}
                                </div>
                              </Link>
                            </td>
                            <td className="hidden lg:table-cell px-5 py-3.5">
                              <span className="text-sm text-zinc-600 truncate block max-w-[200px]">
                                {professor.institution || "-"}
                              </span>
                            </td>
                            <td className="hidden md:table-cell px-5 py-3.5">
                              {professor.topics.length > 0 ? (
                                <div className="flex flex-wrap gap-1">
                                  {professor.topics.slice(0, 2).map((topic) => (
                                    <span
                                      key={topic.id}
                                      className="inline-block px-2 py-0.5 bg-zinc-100 text-zinc-600 rounded-md text-xs truncate max-w-[140px]"
                                    >
                                      {topic.name}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-sm text-zinc-400">-</span>
                              )}
                            </td>
                            <td className="hidden sm:table-cell px-5 py-3.5 text-right">
                              <span className="text-sm font-medium text-zinc-900 tabular-nums">
                                {formatNumber(professor.worksCount)}
                              </span>
                            </td>
                            <td className="hidden sm:table-cell px-5 py-3.5 text-right">
                              <span className="text-sm font-medium text-zinc-900 tabular-nums">
                                {formatNumber(professor.citedByCount)}
                              </span>
                            </td>
                            <td className="px-5 py-3.5">
                              <StatusBadge status={professor.status} />
                            </td>
                            <td className="hidden lg:table-cell px-5 py-3.5">
                              <span className="text-sm text-zinc-500">
                                {new Date(professor.createdAt).toLocaleDateString()}
                              </span>
                            </td>
                            <td className="pr-4 py-3.5">
                              <Link href={`/dashboard/researchers/${professor.id}`}>
                                <ArrowRight className="h-4 w-4 text-zinc-300 group-hover:text-zinc-500 group-hover:translate-x-0.5 transition-all duration-200" />
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {pagination && pagination.totalPages > 1 && (
                  <div className="px-5 py-4 border-t border-zinc-100 flex items-center justify-between">
                    <p className="text-sm text-zinc-500">
                      Showing {showingFrom}-{showingTo} of {pagination.total}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => goToPage(currentPage - 1)}
                        disabled={currentPage <= 1}
                        className="flex items-center gap-1 px-3 py-1.5 text-sm border border-zinc-200 rounded-lg hover:bg-zinc-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Prev
                      </button>
                      <span className="text-sm text-zinc-600 px-2">
                        Page {currentPage} of {pagination.totalPages}
                      </span>
                      <button
                        onClick={() => goToPage(currentPage + 1)}
                        disabled={currentPage >= pagination.totalPages}
                        className="flex items-center gap-1 px-3 py-1.5 text-sm border border-zinc-200 rounded-lg hover:bg-zinc-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Next
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="py-14 text-center">
                <div className="h-12 w-12 mx-auto rounded-full bg-zinc-100 flex items-center justify-center">
                  <Users className="h-6 w-6 text-zinc-400" />
                </div>
                <p className="mt-3 text-sm text-zinc-500">
                  No professors found.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
