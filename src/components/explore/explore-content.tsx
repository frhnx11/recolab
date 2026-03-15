"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Users, Building2, Loader2, BookOpen, Globe, X, ArrowRight, FileText, GraduationCap } from "lucide-react";
import Link from "next/link";
import { ProfessorRow } from "./professor-row";
import { PublicationRow } from "./publication-row";
import { StudentRow } from "./student-row";
import { ExploreFilters, type Topic, type Institute, type SelectedFilters } from "./explore-filters";

interface Professor {
  id: string;
  name: string | null;
  image: string | null;
  institution: string | null;
  department: string | null;
  country: string | null;
  topics: { id: string; name: string }[];
  worksCount: number;
  citedByCount: number;
}

interface PublicationExplore {
  id: string;
  title: string;
  doi: string | null;
  publicationYear: number | null;
  journalName: string | null;
  type: string | null;
  citedByCount: number;
  isOpenAccess: boolean;
  oaUrl: string | null;
  topics: { name: string; field: string; score: number }[];
  authorName: string | null;
  authorInstitution: string | null;
  researcherProfileId: string;
}

interface Student {
  id: string;
  userId: string;
  name: string | null;
  image: string | null;
  institution: string | null;
  department: string | null;
  degree: string | null;
  major: string | null;
  country: string | null;
  researchInterests: string[];
  matchingInterest?: string | null;
}

interface InstituteItem {
  id: string;
  name: string;
  countryCode: string | null;
  type: string | null;
  city: string | null;
  website: string | null;
  logoUrl: string | null;
  professorCount: number;
  studentCount: number;
}

interface ExploreContentProps {
  countries: string[];
  initialProfessorsInField: Professor[];
  initialProfessorsInInstitute: Professor[];
  initialPublicationsInField: PublicationExplore[];
  initialPublicationsInInstitute: PublicationExplore[];
  initialStudentsInField: Student[];
  initialStudentsInInstitute: Student[];
  hasProfile: boolean;
  hasTopics: boolean;
  hasInstitute: boolean;
  currentInstituteName: string | null;
}

type ActiveTab = "professors" | "students" | "publications" | "institutes";

function formatNumber(num: number): string {
  return num.toLocaleString();
}

export function ExploreContent({
  countries,
  initialProfessorsInField,
  initialProfessorsInInstitute,
  initialPublicationsInField,
  initialPublicationsInInstitute,
  initialStudentsInField,
  initialStudentsInInstitute,
  hasProfile,
  hasTopics,
  hasInstitute,
  currentInstituteName,
}: ExploreContentProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = (searchParams.get("tab") || "professors") as ActiveTab;
  const [professors, setProfessors] = useState<Professor[]>([]);
  const [publications, setPublications] = useState<PublicationExplore[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [institutes, setInstitutes] = useState<InstituteItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFiltered, setIsFiltered] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState<SelectedFilters>({
    topics: [],
    institutes: [],
    countries: [],
  });

  // Check if any filters are active
  const hasActiveFilters =
    searchParams.get("q") ||
    searchParams.get("topicIds") ||
    searchParams.get("instituteIds") ||
    searchParams.get("countries");

  // Update URL helper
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
    router.push(`/dashboard/explore${queryString ? `?${queryString}` : ""}`, { scroll: false });
  }, [router, searchParams]);

  // Handle removing filters from chips
  const handleRemoveTopic = (topicId: string) => {
    const newTopics = selectedFilters.topics.filter((t) => t.id !== topicId);
    const topicIds = newTopics.map((t) => t.id).join(",");
    updateUrl({ topicIds: topicIds || null });
  };

  const handleRemoveInstitute = (instituteId: string) => {
    const newInstitutes = selectedFilters.institutes.filter((i) => i.id !== instituteId);
    const instituteIds = newInstitutes.map((i) => i.id).join(",");
    updateUrl({ instituteIds: instituteIds || null });
  };

  const handleRemoveCountry = (country: string) => {
    const newCountries = selectedFilters.countries.filter((c) => c !== country);
    const countriesParam = newCountries.join(",");
    updateUrl({ countries: countriesParam || null });
  };

  // Fetch data when filters change - fetches based on active tab
  useEffect(() => {
    const fetchData = async () => {
      // Institutes tab always fetches (no filter guard)
      if (activeTab === "institutes") {
        setIsLoading(true);
        try {
          const params = new URLSearchParams();
          const q = searchParams.get("q");
          if (q) params.set("q", q);

          const res = await fetch(`/api/institutes/registered?${params.toString()}`);
          if (res.ok) {
            const data = await res.json();
            setInstitutes(data.institutes);
          }
        } catch (err) {
          console.error("Failed to fetch data:", err);
        } finally {
          setIsLoading(false);
        }
        return;
      }

      if (!hasActiveFilters) {
        setIsFiltered(false);
        setProfessors([]);
        setPublications([]);
        setStudents([]);
        return;
      }

      setIsLoading(true);
      setIsFiltered(true);

      try {
        const params = new URLSearchParams();
        const q = searchParams.get("q");
        const topicIds = searchParams.get("topicIds");
        const instituteIds = searchParams.get("instituteIds");
        const countriesParam = searchParams.get("countries");

        if (q) params.set("q", q);
        if (topicIds) params.set("topicIds", topicIds);
        if (instituteIds) params.set("instituteIds", instituteIds);
        if (countriesParam) params.set("countries", countriesParam);

        if (activeTab === "professors") {
          const res = await fetch(`/api/professors/search?${params.toString()}`);
          if (res.ok) {
            const data = await res.json();
            setProfessors(data.professors);
          }
        } else if (activeTab === "students") {
          const res = await fetch(`/api/students/search?${params.toString()}`);
          if (res.ok) {
            const data = await res.json();
            setStudents(data.students);
          }
        } else {
          const res = await fetch(`/api/publications/search?${params.toString()}`);
          if (res.ok) {
            const data = await res.json();
            setPublications(data.publications);
          }
        }
      } catch (err) {
        console.error("Failed to fetch data:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [searchParams, hasActiveFilters, activeTab]);

  // Handle filter changes from ExploreFilters component
  const handleFiltersChange = useCallback((filters: SelectedFilters) => {
    setSelectedFilters(filters);
  }, []);

  const hasSelectedFilters =
    selectedFilters.topics.length > 0 ||
    selectedFilters.institutes.length > 0 ||
    selectedFilters.countries.length > 0;

  if (!hasProfile) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">Explore</h1>
        <p className="mt-2 text-zinc-600">
          Discover researchers, publications, and projects in your field.
        </p>
        <div className="mt-8 py-14 bg-white rounded-2xl border border-zinc-200 shadow-sm text-center">
          <div className="h-14 w-14 mx-auto rounded-full bg-zinc-100 flex items-center justify-center">
            <Users className="h-7 w-7 text-zinc-400" />
          </div>
          <p className="mt-4 text-zinc-600 text-sm">
            Set up your researcher profile to see professors in your field.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header with Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Explore</h1>
          <p className="mt-1 text-zinc-600">
            Discover researchers, publications, and projects in your field.
          </p>
        </div>
        <ExploreFilters countries={countries} layout="header" activeTab={activeTab} />
      </div>

      {/* Filter Buttons - hidden on institutes tab */}
      {activeTab !== "institutes" && (
        <div className="mt-6">
          <ExploreFilters
            countries={countries}
            layout="filters"
            onFiltersChange={handleFiltersChange}
          />
        </div>
      )}

      {/* Selected Filter Chips - hidden on institutes tab */}
      {activeTab !== "institutes" && hasSelectedFilters && (
        <div className="mt-4 flex flex-wrap gap-2">
          {/* Topic chips */}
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

          {/* Institute chips */}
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

          {/* Country chips */}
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

      {/* Results Section */}
      <div className="mt-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 text-zinc-400 animate-spin" />
          </div>
        ) : activeTab === "professors" ? (
          /* ===== PROFESSORS TAB ===== */
          isFiltered ? (
            /* Filtered Results - Table View */
            <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-zinc-100 flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-zinc-100 flex items-center justify-center">
                  <Users className="h-5 w-5 text-zinc-600" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-zinc-900">
                    Search Results
                  </h2>
                  <p className="text-xs text-zinc-500">
                    {professors.length} professor{professors.length !== 1 ? "s" : ""} found
                  </p>
                </div>
              </div>

              {professors.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-zinc-200/80 bg-zinc-50/80">
                        <th className="px-5 py-3 text-left text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          Researcher
                        </th>
                        <th className="hidden md:table-cell px-5 py-3 text-left text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          Department
                        </th>
                        <th className="hidden sm:table-cell px-5 py-3 text-left text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          Topics
                        </th>
                        <th className="px-5 py-3 text-right text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          Works
                        </th>
                        <th className="px-5 py-3 text-right text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          Citations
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
                                  {professor.institution && (
                                    <p className="text-xs text-zinc-500 truncate flex items-center gap-1">
                                      <Building2 className="h-3 w-3 flex-shrink-0" />
                                      {professor.institution}
                                    </p>
                                  )}
                                </div>
                              </Link>
                            </td>
                            <td className="hidden md:table-cell px-5 py-3.5">
                              <span className="text-sm text-zinc-600">
                                {professor.department || "-"}
                              </span>
                            </td>
                            <td className="hidden sm:table-cell px-5 py-3.5">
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
                            <td className="px-5 py-3.5 text-right">
                              <span className="text-sm font-medium text-zinc-900 tabular-nums">
                                {formatNumber(professor.worksCount)}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <span className="text-sm font-medium text-zinc-900 tabular-nums">
                                {formatNumber(professor.citedByCount)}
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
              ) : (
                <div className="py-14 text-center">
                  <div className="h-12 w-12 mx-auto rounded-full bg-zinc-100 flex items-center justify-center">
                    <Users className="h-6 w-6 text-zinc-400" />
                  </div>
                  <p className="mt-3 text-sm text-zinc-500">
                    No professors found matching your filters.
                  </p>
                </div>
              )}
            </div>
          ) : (
            /* Default View - Two Boxes */
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Box - Professors in your Field */}
              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-zinc-100 flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-zinc-100 flex items-center justify-center">
                    <Users className="h-5 w-5 text-zinc-600" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-zinc-900">
                      Professors in your Field
                    </h2>
                    <p className="text-xs text-zinc-500">
                      Researchers with shared research topics
                    </p>
                  </div>
                </div>
                <div className="p-2">
                  {initialProfessorsInField.length > 0 ? (
                    <div className="divide-y divide-zinc-100">
                      {initialProfessorsInField.map((professor) => (
                        <ProfessorRow
                          key={professor.id}
                          id={professor.id}
                          name={professor.name ?? "Unknown"}
                          image={professor.image}
                          institution={professor.institution}
                          department={professor.department}
                          matchingTopic={professor.topics[0]?.name}
                          worksCount={professor.worksCount}
                          citedByCount={professor.citedByCount}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="py-10 text-center">
                      <div className="h-12 w-12 mx-auto rounded-full bg-zinc-100 flex items-center justify-center">
                        <Users className="h-6 w-6 text-zinc-400" />
                      </div>
                      <p className="mt-3 text-sm text-zinc-500">
                        {!hasTopics
                          ? "Add research topics to your profile to find researchers in your field."
                          : "No professors found with matching research topics."}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Box - Professors in your Institute */}
              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-zinc-100 flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-zinc-100 flex items-center justify-center">
                    <Building2 className="h-5 w-5 text-zinc-600" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-zinc-900">
                      Professors in your Institute
                    </h2>
                    <p className="text-xs text-zinc-500">
                      {currentInstituteName ?? "Set your institute to see colleagues"}
                    </p>
                  </div>
                </div>
                <div className="p-2">
                  {initialProfessorsInInstitute.length > 0 ? (
                    <div className="divide-y divide-zinc-100">
                      {initialProfessorsInInstitute.map((professor) => (
                        <ProfessorRow
                          key={professor.id}
                          id={professor.id}
                          name={professor.name ?? "Unknown"}
                          image={professor.image}
                          institution={professor.institution}
                          department={professor.department}
                          worksCount={professor.worksCount}
                          citedByCount={professor.citedByCount}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="py-10 text-center">
                      <div className="h-12 w-12 mx-auto rounded-full bg-zinc-100 flex items-center justify-center">
                        <Building2 className="h-6 w-6 text-zinc-400" />
                      </div>
                      <p className="mt-3 text-sm text-zinc-500">
                        {!hasInstitute
                          ? "Set your current institute to find colleagues."
                          : "No other professors found at your institute."}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        ) : activeTab === "students" ? (
          /* ===== STUDENTS TAB ===== */
          isFiltered ? (
            /* Filtered Results - Table View */
            <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-zinc-100 flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-zinc-100 flex items-center justify-center">
                  <GraduationCap className="h-5 w-5 text-zinc-600" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-zinc-900">
                    Search Results
                  </h2>
                  <p className="text-xs text-zinc-500">
                    {students.length} student{students.length !== 1 ? "s" : ""} found
                  </p>
                </div>
              </div>

              {students.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-zinc-200/80 bg-zinc-50/80">
                        <th className="px-5 py-3 text-left text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          Student
                        </th>
                        <th className="hidden md:table-cell px-5 py-3 text-left text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          Department
                        </th>
                        <th className="hidden sm:table-cell px-5 py-3 text-left text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          Interests
                        </th>
                        <th className="px-5 py-3 text-left text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          Degree
                        </th>
                        <th className="w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {students.map((student) => {
                        const sName = student.name ?? "Unknown";
                        const initials = sName
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()
                          .slice(0, 2);

                        return (
                          <tr
                            key={student.id}
                            className="group hover:bg-zinc-50/80 transition-colors"
                          >
                            <td className="px-5 py-3.5">
                              <Link
                                href={`/dashboard/students/${student.id}`}
                                className="flex items-center gap-3"
                              >
                                <div className="h-9 w-9 rounded-full bg-gradient-to-br from-zinc-800 to-zinc-600 flex items-center justify-center flex-shrink-0 overflow-hidden ring-1 ring-zinc-200">
                                  {student.image ? (
                                    <img
                                      src={student.image}
                                      alt={sName}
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
                                    {sName}
                                  </p>
                                  {student.institution && (
                                    <p className="text-xs text-zinc-500 truncate flex items-center gap-1">
                                      <Building2 className="h-3 w-3 flex-shrink-0" />
                                      {student.institution}
                                    </p>
                                  )}
                                </div>
                              </Link>
                            </td>
                            <td className="hidden md:table-cell px-5 py-3.5">
                              <span className="text-sm text-zinc-600">
                                {student.department || "-"}
                              </span>
                            </td>
                            <td className="hidden sm:table-cell px-5 py-3.5">
                              {student.researchInterests.length > 0 ? (
                                <div className="flex flex-wrap gap-1">
                                  {student.researchInterests.slice(0, 2).map((interest) => (
                                    <span
                                      key={interest}
                                      className="inline-block px-2 py-0.5 bg-zinc-100 text-zinc-600 rounded-md text-xs truncate max-w-[140px]"
                                    >
                                      {interest}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-sm text-zinc-400">-</span>
                              )}
                            </td>
                            <td className="px-5 py-3.5">
                              <span className="text-sm text-zinc-600">
                                {student.degree || "-"}
                              </span>
                            </td>
                            <td className="pr-4 py-3.5">
                              <Link href={`/dashboard/students/${student.id}`}>
                                <ArrowRight className="h-4 w-4 text-zinc-300 group-hover:text-zinc-500 group-hover:translate-x-0.5 transition-all duration-200" />
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-14 text-center">
                  <div className="h-12 w-12 mx-auto rounded-full bg-zinc-100 flex items-center justify-center">
                    <GraduationCap className="h-6 w-6 text-zinc-400" />
                  </div>
                  <p className="mt-3 text-sm text-zinc-500">
                    No students found matching your filters.
                  </p>
                </div>
              )}
            </div>
          ) : (
            /* Default View - Two Boxes */
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Box - Students in your Field */}
              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-zinc-100 flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-zinc-100 flex items-center justify-center">
                    <GraduationCap className="h-5 w-5 text-zinc-600" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-zinc-900">
                      Students in your Field
                    </h2>
                    <p className="text-xs text-zinc-500">
                      Students with shared research interests
                    </p>
                  </div>
                </div>
                <div className="p-2">
                  {initialStudentsInField.length > 0 ? (
                    <div className="divide-y divide-zinc-100">
                      {initialStudentsInField.map((student) => (
                        <StudentRow
                          key={student.id}
                          id={student.id}
                          name={student.name ?? "Unknown"}
                          image={student.image}
                          institution={student.institution}
                          department={student.department}
                          degree={student.degree}
                          major={student.major}
                          matchingInterest={student.matchingInterest}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="py-10 text-center">
                      <div className="h-12 w-12 mx-auto rounded-full bg-zinc-100 flex items-center justify-center">
                        <GraduationCap className="h-6 w-6 text-zinc-400" />
                      </div>
                      <p className="mt-3 text-sm text-zinc-500">
                        {!hasTopics
                          ? "Add research interests to your profile to find students in your field."
                          : "No students found with matching research interests."}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Box - Students in your Institute */}
              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-zinc-100 flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-zinc-100 flex items-center justify-center">
                    <Building2 className="h-5 w-5 text-zinc-600" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-zinc-900">
                      Students in your Institute
                    </h2>
                    <p className="text-xs text-zinc-500">
                      {currentInstituteName ?? "Set your institute to see fellow students"}
                    </p>
                  </div>
                </div>
                <div className="p-2">
                  {initialStudentsInInstitute.length > 0 ? (
                    <div className="divide-y divide-zinc-100">
                      {initialStudentsInInstitute.map((student) => (
                        <StudentRow
                          key={student.id}
                          id={student.id}
                          name={student.name ?? "Unknown"}
                          image={student.image}
                          institution={student.institution}
                          department={student.department}
                          degree={student.degree}
                          major={student.major}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="py-10 text-center">
                      <div className="h-12 w-12 mx-auto rounded-full bg-zinc-100 flex items-center justify-center">
                        <Building2 className="h-6 w-6 text-zinc-400" />
                      </div>
                      <p className="mt-3 text-sm text-zinc-500">
                        {!hasInstitute
                          ? "Set your current institute to find fellow students."
                          : "No other students found at your institute."}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        ) : activeTab === "institutes" ? (
          /* ===== INSTITUTES TAB ===== */
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-zinc-100 flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-zinc-100 flex items-center justify-center">
                <Building2 className="h-5 w-5 text-zinc-600" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-zinc-900">
                  Institutes
                </h2>
                <p className="text-xs text-zinc-500">
                  {institutes.length} institute{institutes.length !== 1 ? "s" : ""}
                </p>
              </div>
            </div>

            {institutes.length > 0 ? (
              <div className="divide-y divide-zinc-100">
                {institutes.map((inst) => {
                  const initials = inst.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()
                    .slice(0, 2);

                  return (
                    <Link
                      key={inst.id}
                      href={`/dashboard/institutes/${inst.id}`}
                      className="group px-6 py-7 flex items-center gap-5 hover:bg-zinc-50 transition-colors"
                    >
                      <div className="h-12 w-12 rounded-full bg-gradient-to-br from-zinc-800 to-zinc-600 flex items-center justify-center flex-shrink-0 overflow-hidden ring-1 ring-zinc-200">
                        {inst.logoUrl ? (
                          <img
                            src={inst.logoUrl}
                            alt={inst.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="text-sm font-semibold text-white">
                            {initials}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-base font-semibold text-zinc-900 truncate group-hover:text-zinc-700 transition-colors">
                          {inst.name}
                        </p>
                        <div className="flex items-center gap-3 mt-1">
                          {(inst.city || inst.countryCode) && (
                            <p className="text-sm text-zinc-500 flex items-center gap-1">
                              <Globe className="h-3.5 w-3.5 flex-shrink-0" />
                              {[inst.city, inst.countryCode].filter(Boolean).join(", ")}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-8 flex-shrink-0">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-zinc-800">{inst.professorCount ?? 0}</p>
                          <p className="text-sm text-zinc-500">Professors</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-zinc-800">{inst.studentCount ?? 0}</p>
                          <p className="text-sm text-zinc-500">Students</p>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-zinc-300 group-hover:text-zinc-500 group-hover:translate-x-0.5 transition-all duration-200 flex-shrink-0" />
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="py-14 text-center">
                <div className="h-12 w-12 mx-auto rounded-full bg-zinc-100 flex items-center justify-center">
                  <Building2 className="h-6 w-6 text-zinc-400" />
                </div>
                <p className="mt-3 text-sm text-zinc-500">
                  No institutes found.
                </p>
              </div>
            )}
          </div>
        ) : (
          /* ===== PUBLICATIONS TAB ===== */
          isFiltered ? (
            /* Filtered Results - Table View */
            <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-zinc-100 flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-zinc-100 flex items-center justify-center">
                  <FileText className="h-5 w-5 text-zinc-600" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-zinc-900">
                    Search Results
                  </h2>
                  <p className="text-xs text-zinc-500">
                    {publications.length} publication{publications.length !== 1 ? "s" : ""} found
                  </p>
                </div>
              </div>

              {publications.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-zinc-200/80 bg-zinc-50/80">
                        <th className="px-5 py-3 text-left text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          Publication
                        </th>
                        <th className="hidden md:table-cell px-5 py-3 text-left text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          Journal
                        </th>
                        <th className="hidden sm:table-cell px-5 py-3 text-right text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          Year
                        </th>
                        <th className="px-5 py-3 text-right text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                          Citations
                        </th>
                        <th className="w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {publications.map((pub) => {
                        const titleUrl = pub.oaUrl || (pub.doi ? `https://doi.org/${pub.doi}` : null);
                        return (
                          <tr
                            key={pub.id}
                            className="group hover:bg-zinc-50/80 transition-colors"
                          >
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-3">
                                <div className="h-9 w-9 rounded-full bg-gradient-to-br from-zinc-800 to-zinc-600 flex items-center justify-center flex-shrink-0 ring-1 ring-zinc-200">
                                  <FileText className="h-4 w-4 text-white" />
                                </div>
                                <div className="min-w-0">
                                  {titleUrl ? (
                                    <a
                                      href={titleUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-sm font-semibold text-zinc-900 truncate block group-hover:text-zinc-700 transition-colors hover:underline"
                                    >
                                      {pub.title}
                                    </a>
                                  ) : (
                                    <p className="text-sm font-semibold text-zinc-900 truncate">
                                      {pub.title}
                                    </p>
                                  )}
                                  <p className="text-xs text-zinc-500 truncate flex items-center gap-1">
                                    {pub.authorName && (
                                      <Link
                                        href={`/dashboard/researchers/${pub.researcherProfileId}`}
                                        className="hover:text-zinc-700 transition-colors"
                                      >
                                        {pub.authorName}
                                      </Link>
                                    )}
                                    {pub.authorName && pub.authorInstitution && (
                                      <span className="text-zinc-300 mx-1">|</span>
                                    )}
                                    {pub.authorInstitution && (
                                      <span className="inline-flex items-center gap-1">
                                        <Building2 className="h-3 w-3 flex-shrink-0" />
                                        {pub.authorInstitution}
                                      </span>
                                    )}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="hidden md:table-cell px-5 py-3.5">
                              <span className="text-sm text-zinc-600 truncate block max-w-[200px]">
                                {pub.journalName || "-"}
                              </span>
                            </td>
                            <td className="hidden sm:table-cell px-5 py-3.5 text-right">
                              <span className="text-sm text-zinc-600 tabular-nums">
                                {pub.publicationYear || "-"}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              <span className="text-sm font-medium text-zinc-900 tabular-nums">
                                {formatNumber(pub.citedByCount)}
                              </span>
                            </td>
                            <td className="pr-4 py-3.5">
                              <Link href={`/dashboard/researchers/${pub.researcherProfileId}`}>
                                <ArrowRight className="h-4 w-4 text-zinc-300 group-hover:text-zinc-500 group-hover:translate-x-0.5 transition-all duration-200" />
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-14 text-center">
                  <div className="h-12 w-12 mx-auto rounded-full bg-zinc-100 flex items-center justify-center">
                    <FileText className="h-6 w-6 text-zinc-400" />
                  </div>
                  <p className="mt-3 text-sm text-zinc-500">
                    No publications found matching your filters.
                  </p>
                </div>
              )}
            </div>
          ) : (
            /* Default View - Two Boxes */
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Box - Publications in your Field */}
              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-zinc-100 flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-zinc-100 flex items-center justify-center">
                    <BookOpen className="h-5 w-5 text-zinc-600" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-zinc-900">
                      Publications in your Field
                    </h2>
                    <p className="text-xs text-zinc-500">
                      Latest from researchers with shared topics
                    </p>
                  </div>
                </div>
                <div className="p-2">
                  {initialPublicationsInField.length > 0 ? (
                    <div className="divide-y divide-zinc-100">
                      {initialPublicationsInField.map((pub) => (
                        <PublicationRow
                          key={pub.id}
                          id={pub.id}
                          title={pub.title}
                          doi={pub.doi}
                          publicationYear={pub.publicationYear}
                          journalName={pub.journalName}
                          type={pub.type}
                          citedByCount={pub.citedByCount}
                          isOpenAccess={pub.isOpenAccess}
                          oaUrl={pub.oaUrl}
                          authorName={pub.authorName}
                          authorInstitution={pub.authorInstitution}
                          researcherProfileId={pub.researcherProfileId}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="py-10 text-center">
                      <div className="h-12 w-12 mx-auto rounded-full bg-zinc-100 flex items-center justify-center">
                        <FileText className="h-6 w-6 text-zinc-400" />
                      </div>
                      <p className="mt-3 text-sm text-zinc-500">
                        {!hasTopics
                          ? "Add research topics to your profile to discover publications in your field."
                          : "No publications found from researchers with matching topics."}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Box - Publications in your Institute */}
              <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-zinc-100 flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-zinc-100 flex items-center justify-center">
                    <Building2 className="h-5 w-5 text-zinc-600" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-zinc-900">
                      Publications in your Institute
                    </h2>
                    <p className="text-xs text-zinc-500">
                      {currentInstituteName ?? "Set your institute to see publications"}
                    </p>
                  </div>
                </div>
                <div className="p-2">
                  {initialPublicationsInInstitute.length > 0 ? (
                    <div className="divide-y divide-zinc-100">
                      {initialPublicationsInInstitute.map((pub) => (
                        <PublicationRow
                          key={pub.id}
                          id={pub.id}
                          title={pub.title}
                          doi={pub.doi}
                          publicationYear={pub.publicationYear}
                          journalName={pub.journalName}
                          type={pub.type}
                          citedByCount={pub.citedByCount}
                          isOpenAccess={pub.isOpenAccess}
                          oaUrl={pub.oaUrl}
                          authorName={pub.authorName}
                          authorInstitution={pub.authorInstitution}
                          researcherProfileId={pub.researcherProfileId}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="py-10 text-center">
                      <div className="h-12 w-12 mx-auto rounded-full bg-zinc-100 flex items-center justify-center">
                        <Building2 className="h-6 w-6 text-zinc-400" />
                      </div>
                      <p className="mt-3 text-sm text-zinc-500">
                        {!hasInstitute
                          ? "Set your current institute to discover publications."
                          : "No publications found from researchers at your institute."}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
