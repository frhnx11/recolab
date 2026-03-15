"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Building2, Loader2, Search, ChevronLeft, ChevronRight, Plus, Users, GraduationCap } from "lucide-react";
import { CreateInstituteModal } from "./create-institute-modal";

interface InstituteItem {
  id: string;
  name: string;
  countryCode: string | null;
  city: string | null;
  type: string | null;
  researcherCount: number;
  studentCount: number;
  hasAccount: boolean;
  accountEmail?: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const BASE_PATH = "/dashboard/admin/institutes";

function AccountBadge({ hasAccount, email }: { hasAccount: boolean; email?: string }) {
  if (hasAccount) {
    return (
      <span
        className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700"
        title={email}
      >
        Active
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-zinc-100 text-zinc-500">
      No Account
    </span>
  );
}

export function AdminInstitutesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [institutes, setInstitutes] = useState<InstituteItem[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const updateUrl = useCallback(
    (updates: Record<string, string | null>) => {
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
    },
    [router, searchParams]
  );

  // Fetch data when search params change
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams();
        const q = searchParams.get("q");
        const page = searchParams.get("page");

        if (q) params.set("q", q);
        if (page) params.set("page", page);

        const res = await fetch(`/api/admin/institutes?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setInstitutes(data.institutes);
          setPagination(data.pagination);
        }
      } catch (err) {
        console.error("Failed to fetch institutes:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [searchParams]);

  // Sync search input with URL
  useEffect(() => {
    setSearchQuery(searchParams.get("q") || "");
  }, [searchParams]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateUrl({ q: searchQuery.trim() || null, page: null });
  };

  const goToPage = (page: number) => {
    updateUrl({ page: page > 1 ? String(page) : null });
  };

  const handleCreated = () => {
    // Refresh the list
    router.refresh();
    // Re-trigger the useEffect by updating URL
    const params = new URLSearchParams(searchParams.toString());
    router.push(`${BASE_PATH}${params.toString() ? `?${params.toString()}` : ""}`, { scroll: false });
  };

  const currentPage = pagination?.page || 1;
  const showingFrom = pagination ? (currentPage - 1) * pagination.limit + 1 : 0;
  const showingTo = pagination ? Math.min(currentPage * pagination.limit, pagination.total) : 0;

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Institutes</h1>
          {pagination && (
            <p className="mt-1 text-zinc-500 text-sm">{pagination.total} total</p>
          )}
        </div>
        <div className="flex items-center gap-3">
          {/* Search */}
          <form onSubmit={handleSearch} className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search institutes..."
              className="pl-9 pr-4 py-2 w-64 bg-zinc-50 border border-zinc-200 rounded-xl text-sm placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 transition-all duration-200"
            />
          </form>
          {/* Create button */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium rounded-xl shadow-sm transition-colors duration-200"
          >
            <Plus className="h-4 w-4" />
            Create New Institute
          </button>
        </div>
      </div>

      {/* Results */}
      <div className="mt-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 text-zinc-400 animate-spin" />
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
            {institutes.length > 0 ? (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-zinc-200/80 bg-zinc-50/80">
                        <th className="px-5 py-3 text-left text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          Institute
                        </th>
                        <th className="hidden md:table-cell px-5 py-3 text-left text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          Country
                        </th>
                        <th className="hidden md:table-cell px-5 py-3 text-left text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          City
                        </th>
                        <th className="hidden lg:table-cell px-5 py-3 text-left text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          Type
                        </th>
                        <th className="hidden sm:table-cell px-5 py-3 text-right text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          Researchers
                        </th>
                        <th className="hidden sm:table-cell px-5 py-3 text-right text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          Students
                        </th>
                        <th className="px-5 py-3 text-left text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          Account
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {institutes.map((institute) => (
                        <tr
                          key={institute.id}
                          className="group hover:bg-zinc-50/80 transition-colors"
                        >
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-zinc-800 to-zinc-600 flex items-center justify-center flex-shrink-0 ring-1 ring-zinc-200">
                                <Building2 className="h-4 w-4 text-white" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-zinc-900 truncate max-w-[250px]">
                                  {institute.name}
                                </p>
                                {institute.hasAccount && institute.accountEmail && (
                                  <p className="text-xs text-zinc-500 truncate">
                                    {institute.accountEmail}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="hidden md:table-cell px-5 py-3.5">
                            <span className="text-sm text-zinc-600">
                              {institute.countryCode || "-"}
                            </span>
                          </td>
                          <td className="hidden md:table-cell px-5 py-3.5">
                            <span className="text-sm text-zinc-600 truncate block max-w-[150px]">
                              {institute.city || "-"}
                            </span>
                          </td>
                          <td className="hidden lg:table-cell px-5 py-3.5">
                            <span className="text-sm text-zinc-600 capitalize">
                              {institute.type || "-"}
                            </span>
                          </td>
                          <td className="hidden sm:table-cell px-5 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <Users className="h-3.5 w-3.5 text-zinc-400" />
                              <span className="text-sm font-medium text-zinc-900 tabular-nums">
                                {institute.researcherCount.toLocaleString()}
                              </span>
                            </div>
                          </td>
                          <td className="hidden sm:table-cell px-5 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <GraduationCap className="h-3.5 w-3.5 text-zinc-400" />
                              <span className="text-sm font-medium text-zinc-900 tabular-nums">
                                {institute.studentCount.toLocaleString()}
                              </span>
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <AccountBadge
                              hasAccount={institute.hasAccount}
                              email={institute.accountEmail}
                            />
                          </td>
                        </tr>
                      ))}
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
                  <Building2 className="h-6 w-6 text-zinc-400" />
                </div>
                <p className="mt-3 text-sm text-zinc-500">No institutes found.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Create Institute Modal */}
      <CreateInstituteModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreated={handleCreated}
      />
    </div>
  );
}
