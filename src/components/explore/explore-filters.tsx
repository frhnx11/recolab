"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X, Loader2, ChevronDown, Building2, Globe, BookOpen, Check } from "lucide-react";

export interface Topic {
  id: string;
  name: string;
  field: string | null;
  domain: string | null;
}

export interface Institute {
  id: string;
  name: string;
  countryCode: string | null;
  city: string | null;
}

export interface SelectedFilters {
  topics: Topic[];
  institutes: Institute[];
  countries: string[];
}

interface ExploreFiltersProps {
  countries: string[];
  layout: "header" | "filters";
  onFiltersChange?: (filters: SelectedFilters) => void;
  activeTab?: string;
  basePath?: string;
}

export function ExploreFilters({ countries, layout, onFiltersChange, activeTab, basePath = "/dashboard/explore" }: ExploreFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchParamsRef = useRef(searchParams);
  searchParamsRef.current = searchParams;

  // Search state
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");

  // Topic filter state - multi-select
  const [selectedTopics, setSelectedTopics] = useState<Topic[]>([]);
  const [topicQuery, setTopicQuery] = useState("");
  const [topicResults, setTopicResults] = useState<Topic[]>([]);
  const [isSearchingTopics, setIsSearchingTopics] = useState(false);
  const [showTopicDropdown, setShowTopicDropdown] = useState(false);
  const topicRef = useRef<HTMLDivElement>(null);

  // Institute filter state - multi-select
  const [selectedInstitutes, setSelectedInstitutes] = useState<Institute[]>([]);
  const [instituteQuery, setInstituteQuery] = useState("");
  const [instituteResults, setInstituteResults] = useState<Institute[]>([]);
  const [isSearchingInstitutes, setIsSearchingInstitutes] = useState(false);
  const [showInstituteDropdown, setShowInstituteDropdown] = useState(false);
  const instituteRef = useRef<HTMLDivElement>(null);

  // Country filter state - multi-select
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const countryRef = useRef<HTMLDivElement>(null);

  // Helper to update URL without causing loops
  const updateUrl = useCallback((updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParamsRef.current.toString());

    Object.entries(updates).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    });

    const queryString = params.toString();
    router.push(`${basePath}${queryString ? `?${queryString}` : ""}`, { scroll: false });
  }, [router, basePath]);

  // Notify parent of filter changes
  useEffect(() => {
    if (onFiltersChange) {
      onFiltersChange({
        topics: selectedTopics,
        institutes: selectedInstitutes,
        countries: selectedCountries,
      });
    }
  }, [selectedTopics, selectedInstitutes, selectedCountries, onFiltersChange]);

  // Initialize from URL params
  useEffect(() => {
    const loadFiltersFromUrl = async () => {
      const topicIdsParam = searchParams.get("topicIds");
      const instituteIdsParam = searchParams.get("instituteIds");
      const countriesParam = searchParams.get("countries");

      // Load topics from IDs
      if (topicIdsParam && selectedTopics.length === 0) {
        const ids = topicIdsParam.split(",").filter(Boolean);
        if (ids.length > 0) {
          try {
            const res = await fetch(`/api/topics/batch?ids=${ids.join(",")}`);
            if (res.ok) {
              const data = await res.json();
              setSelectedTopics(data.topics || []);
            }
          } catch (err) {
            console.error("Failed to load topics:", err);
          }
        }
      }

      // Load institutes from IDs
      if (instituteIdsParam && selectedInstitutes.length === 0) {
        const ids = instituteIdsParam.split(",").filter(Boolean);
        if (ids.length > 0) {
          try {
            const res = await fetch(`/api/institutes/batch?ids=${ids.join(",")}`);
            if (res.ok) {
              const data = await res.json();
              setSelectedInstitutes(data.institutes || []);
            }
          } catch (err) {
            console.error("Failed to load institutes:", err);
          }
        }
      }

      // Load countries
      if (countriesParam && selectedCountries.length === 0) {
        const countryCodes = countriesParam.split(",").filter(Boolean);
        setSelectedCountries(countryCodes);
      }
    };

    loadFiltersFromUrl();
  }, []); // Only run once on mount

  // Debounced search - only for header layout
  useEffect(() => {
    if (layout !== "header") return;

    const timer = setTimeout(() => {
      const currentQ = searchParamsRef.current.get("q") || "";
      if (searchQuery !== currentQ) {
        updateUrl({ q: searchQuery || null });
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, layout, updateUrl]);

  // Search topics
  const searchTopics = useCallback(async (query: string) => {
    if (query.length < 2) {
      setTopicResults([]);
      return;
    }

    setIsSearchingTopics(true);
    try {
      const res = await fetch(`/api/topics/search?q=${encodeURIComponent(query)}`);
      if (res.ok) {
        const data = await res.json();
        setTopicResults(data.topics);
      }
    } catch (err) {
      console.error("Topic search error:", err);
    } finally {
      setIsSearchingTopics(false);
    }
  }, []);

  // Debounced topic search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (topicQuery) {
        searchTopics(topicQuery);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [topicQuery, searchTopics]);

  // Search institutes
  const searchInstitutes = useCallback(async (query: string) => {
    if (query.length < 2) {
      setInstituteResults([]);
      return;
    }

    setIsSearchingInstitutes(true);
    try {
      const res = await fetch(`/api/institutes/search?q=${encodeURIComponent(query)}`);
      if (res.ok) {
        const data = await res.json();
        setInstituteResults(data.institutes);
      }
    } catch (err) {
      console.error("Institute search error:", err);
    } finally {
      setIsSearchingInstitutes(false);
    }
  }, []);

  // Debounced institute search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (instituteQuery) {
        searchInstitutes(instituteQuery);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [instituteQuery, searchInstitutes]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    if (layout !== "filters") return;

    const handleClickOutside = (e: MouseEvent) => {
      if (topicRef.current && !topicRef.current.contains(e.target as Node)) {
        setShowTopicDropdown(false);
      }
      if (instituteRef.current && !instituteRef.current.contains(e.target as Node)) {
        setShowInstituteDropdown(false);
      }
      if (countryRef.current && !countryRef.current.contains(e.target as Node)) {
        setShowCountryDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [layout]);

  const handleTopicSelect = (topic: Topic) => {
    const isSelected = selectedTopics.some((t) => t.id === topic.id);
    let newTopics: Topic[];

    if (isSelected) {
      newTopics = selectedTopics.filter((t) => t.id !== topic.id);
    } else {
      newTopics = [...selectedTopics, topic];
    }

    setSelectedTopics(newTopics);
    setTopicQuery("");
    setTopicResults([]);

    const topicIds = newTopics.map((t) => t.id).join(",");
    updateUrl({ topicIds: topicIds || null });
  };

  const handleTopicRemove = (topicId: string) => {
    const newTopics = selectedTopics.filter((t) => t.id !== topicId);
    setSelectedTopics(newTopics);

    const topicIds = newTopics.map((t) => t.id).join(",");
    updateUrl({ topicIds: topicIds || null });
  };

  const handleInstituteSelect = (institute: Institute) => {
    const isSelected = selectedInstitutes.some((i) => i.id === institute.id);
    let newInstitutes: Institute[];

    if (isSelected) {
      newInstitutes = selectedInstitutes.filter((i) => i.id !== institute.id);
    } else {
      newInstitutes = [...selectedInstitutes, institute];
    }

    setSelectedInstitutes(newInstitutes);
    setInstituteQuery("");
    setInstituteResults([]);

    const instituteIds = newInstitutes.map((i) => i.id).join(",");
    updateUrl({ instituteIds: instituteIds || null });
  };

  const handleInstituteRemove = (instituteId: string) => {
    const newInstitutes = selectedInstitutes.filter((i) => i.id !== instituteId);
    setSelectedInstitutes(newInstitutes);

    const instituteIds = newInstitutes.map((i) => i.id).join(",");
    updateUrl({ instituteIds: instituteIds || null });
  };

  const handleCountrySelect = (country: string) => {
    const isSelected = selectedCountries.includes(country);
    let newCountries: string[];

    if (isSelected) {
      newCountries = selectedCountries.filter((c) => c !== country);
    } else {
      newCountries = [...selectedCountries, country];
    }

    setSelectedCountries(newCountries);

    const countriesParam = newCountries.join(",");
    updateUrl({ countries: countriesParam || null });
  };

  const handleCountryRemove = (country: string) => {
    const newCountries = selectedCountries.filter((c) => c !== country);
    setSelectedCountries(newCountries);

    const countriesParam = newCountries.join(",");
    updateUrl({ countries: countriesParam || null });
  };

  const clearAllFilters = () => {
    setSearchQuery("");
    setSelectedTopics([]);
    setSelectedInstitutes([]);
    setSelectedCountries([]);
    router.push(basePath, { scroll: false });
  };

  const hasActiveFilters =
    searchParams.get("q") ||
    selectedTopics.length > 0 ||
    selectedInstitutes.length > 0 ||
    selectedCountries.length > 0;

  // Header layout - just the search bar
  if (layout === "header") {
    return (
      <div className="relative w-full max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={
            activeTab === "students"
              ? "Search students..."
              : activeTab === "publications"
                ? "Search publications..."
                : activeTab === "institutes"
                  ? "Search institutes..."
                  : "Search professors..."
          }
          className="w-full pl-9 pr-9 py-2 bg-white border border-zinc-200 rounded-lg text-sm placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 transition-all duration-200"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-zinc-400 hover:text-zinc-600 transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    );
  }

  // Filters layout - filter buttons
  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Topic Filter */}
      <div ref={topicRef} className="relative">
        <button
          onClick={() => setShowTopicDropdown(!showTopicDropdown)}
          className={`flex items-center gap-2 px-4 py-2.5 border rounded-xl text-sm transition-colors ${
            selectedTopics.length > 0
              ? "bg-zinc-900 text-white border-zinc-900"
              : "bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50"
          }`}
        >
          <BookOpen className={`h-4 w-4 ${selectedTopics.length > 0 ? "text-white" : "text-zinc-400"}`} />
          <span>Topic{selectedTopics.length > 0 ? ` (${selectedTopics.length})` : ""}</span>
          <ChevronDown className={`h-4 w-4 ${selectedTopics.length > 0 ? "text-white" : "text-zinc-400"}`} />
        </button>

        {showTopicDropdown && (
          <div className="absolute z-20 mt-2 w-72 bg-white border border-zinc-200 rounded-xl shadow-lg overflow-hidden">
            <div className="p-2 border-b border-zinc-100">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                <input
                  type="text"
                  value={topicQuery}
                  onChange={(e) => setTopicQuery(e.target.value)}
                  placeholder="Search topics..."
                  className="w-full pl-9 pr-4 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-zinc-300"
                  autoFocus
                />
                {isSearchingTopics && (
                  <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 animate-spin" />
                )}
              </div>
            </div>
            <div className="max-h-60 overflow-y-auto">
              {topicResults.length > 0 ? (
                topicResults.map((topic) => {
                  const isSelected = selectedTopics.some((t) => t.id === topic.id);
                  return (
                    <button
                      key={topic.id}
                      onClick={() => handleTopicSelect(topic)}
                      className="w-full px-4 py-3 text-left hover:bg-zinc-50 flex items-center gap-3 border-b border-zinc-100 last:border-b-0 transition-colors"
                    >
                      <div className={`h-4 w-4 rounded border flex items-center justify-center flex-shrink-0 ${
                        isSelected ? "bg-zinc-900 border-zinc-900" : "border-zinc-300"
                      }`}>
                        {isSelected && <Check className="h-3 w-3 text-white" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-sm font-medium text-zinc-900 truncate block">
                          {topic.name}
                        </span>
                        {topic.field && (
                          <span className="text-xs text-zinc-500 truncate block">
                            {topic.field}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })
              ) : topicQuery.length >= 2 ? (
                <div className="px-4 py-6 text-sm text-zinc-500 text-center">
                  No topics found
                </div>
              ) : (
                <div className="px-4 py-6 text-sm text-zinc-500 text-center">
                  Type to search topics
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Institute Filter */}
      <div ref={instituteRef} className="relative">
        <button
          onClick={() => setShowInstituteDropdown(!showInstituteDropdown)}
          className={`flex items-center gap-2 px-4 py-2.5 border rounded-xl text-sm transition-colors ${
            selectedInstitutes.length > 0
              ? "bg-zinc-900 text-white border-zinc-900"
              : "bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50"
          }`}
        >
          <Building2 className={`h-4 w-4 ${selectedInstitutes.length > 0 ? "text-white" : "text-zinc-400"}`} />
          <span>Institute{selectedInstitutes.length > 0 ? ` (${selectedInstitutes.length})` : ""}</span>
          <ChevronDown className={`h-4 w-4 ${selectedInstitutes.length > 0 ? "text-white" : "text-zinc-400"}`} />
        </button>

        {showInstituteDropdown && (
          <div className="absolute z-20 mt-2 w-80 bg-white border border-zinc-200 rounded-xl shadow-lg overflow-hidden">
            <div className="p-2 border-b border-zinc-100">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                <input
                  type="text"
                  value={instituteQuery}
                  onChange={(e) => setInstituteQuery(e.target.value)}
                  placeholder="Search institutes..."
                  className="w-full pl-9 pr-4 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-zinc-300"
                  autoFocus
                />
                {isSearchingInstitutes && (
                  <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 animate-spin" />
                )}
              </div>
            </div>
            <div className="max-h-60 overflow-y-auto">
              {instituteResults.length > 0 ? (
                instituteResults.map((institute) => {
                  const isSelected = selectedInstitutes.some((i) => i.id === institute.id);
                  return (
                    <button
                      key={institute.id}
                      onClick={() => handleInstituteSelect(institute)}
                      className="w-full px-4 py-3 text-left hover:bg-zinc-50 flex items-center gap-3 border-b border-zinc-100 last:border-b-0 transition-colors"
                    >
                      <div className={`h-4 w-4 rounded border flex items-center justify-center flex-shrink-0 ${
                        isSelected ? "bg-zinc-900 border-zinc-900" : "border-zinc-300"
                      }`}>
                        {isSelected && <Check className="h-3 w-3 text-white" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-zinc-900 truncate">
                          {institute.name}
                        </p>
                        {(institute.city || institute.countryCode) && (
                          <p className="text-xs text-zinc-500 truncate">
                            {[institute.city, institute.countryCode].filter(Boolean).join(", ")}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })
              ) : instituteQuery.length >= 2 ? (
                <div className="px-4 py-6 text-sm text-zinc-500 text-center">
                  No institutes found
                </div>
              ) : (
                <div className="px-4 py-6 text-sm text-zinc-500 text-center">
                  Type to search institutes
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Country Filter */}
      <div ref={countryRef} className="relative">
        <button
          onClick={() => setShowCountryDropdown(!showCountryDropdown)}
          className={`flex items-center gap-2 px-4 py-2.5 border rounded-xl text-sm transition-colors ${
            selectedCountries.length > 0
              ? "bg-zinc-900 text-white border-zinc-900"
              : "bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50"
          }`}
        >
          <Globe className={`h-4 w-4 ${selectedCountries.length > 0 ? "text-white" : "text-zinc-400"}`} />
          <span>Country{selectedCountries.length > 0 ? ` (${selectedCountries.length})` : ""}</span>
          <ChevronDown className={`h-4 w-4 ${selectedCountries.length > 0 ? "text-white" : "text-zinc-400"}`} />
        </button>

        {showCountryDropdown && (
          <div className="absolute z-20 mt-2 w-48 bg-white border border-zinc-200 rounded-xl shadow-lg overflow-hidden">
            <div className="max-h-60 overflow-y-auto">
              {countries.length > 0 ? (
                countries.map((country) => {
                  const isSelected = selectedCountries.includes(country);
                  return (
                    <button
                      key={country}
                      onClick={() => handleCountrySelect(country)}
                      className="w-full px-4 py-2.5 text-left hover:bg-zinc-50 flex items-center gap-3 text-sm text-zinc-700 border-b border-zinc-100 last:border-b-0 transition-colors"
                    >
                      <div className={`h-4 w-4 rounded border flex items-center justify-center flex-shrink-0 ${
                        isSelected ? "bg-zinc-900 border-zinc-900" : "border-zinc-300"
                      }`}>
                        {isSelected && <Check className="h-3 w-3 text-white" />}
                      </div>
                      <span>{country}</span>
                    </button>
                  );
                })
              ) : (
                <div className="px-4 py-6 text-sm text-zinc-500 text-center">
                  No countries available
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Spacer to push Clear filters to the right */}
      <div className="flex-1" />

      {/* Clear All Filters */}
      {hasActiveFilters && (
        <button
          onClick={clearAllFilters}
          className="flex items-center gap-2 px-4 py-2.5 text-sm text-zinc-500 hover:text-zinc-700 transition-colors"
        >
          <X className="h-4 w-4" />
          Clear filters
        </button>
      )}
    </div>
  );
}

// Export handler functions for external use
export function useFilterHandlers() {
  return {
    handleTopicRemove: (topicId: string, selectedTopics: Topic[], setSelectedTopics: (topics: Topic[]) => void, updateUrl: (updates: Record<string, string | null>) => void) => {
      const newTopics = selectedTopics.filter((t) => t.id !== topicId);
      setSelectedTopics(newTopics);
      const topicIds = newTopics.map((t) => t.id).join(",");
      updateUrl({ topicIds: topicIds || null });
    },
    handleInstituteRemove: (instituteId: string, selectedInstitutes: Institute[], setSelectedInstitutes: (institutes: Institute[]) => void, updateUrl: (updates: Record<string, string | null>) => void) => {
      const newInstitutes = selectedInstitutes.filter((i) => i.id !== instituteId);
      setSelectedInstitutes(newInstitutes);
      const instituteIds = newInstitutes.map((i) => i.id).join(",");
      updateUrl({ instituteIds: instituteIds || null });
    },
    handleCountryRemove: (country: string, selectedCountries: string[], setSelectedCountries: (countries: string[]) => void, updateUrl: (updates: Record<string, string | null>) => void) => {
      const newCountries = selectedCountries.filter((c) => c !== country);
      setSelectedCountries(newCountries);
      const countriesParam = newCountries.join(",");
      updateUrl({ countries: countriesParam || null });
    },
  };
}
