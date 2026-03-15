"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Building2,
  Globe,
  MapPin,
  Calendar,
  Mail,
  Phone,
  ExternalLink,
  Users,
  GraduationCap,
  Loader2,
  Search,
  FolderKanban,
} from "lucide-react";
import { ProfessorRow } from "@/components/explore/professor-row";
import { StudentRow } from "@/components/explore/student-row";

interface InstituteProfile {
  description: string | null;
  foundedYear: number | null;
  contactEmail: string | null;
  contactPhone: string | null;
  address: string | null;
  logoUrl: string | null;
  bannerUrl: string | null;
  linkedinUrl: string | null;
  twitterUrl: string | null;
  website: string | null;
}

interface InstituteData {
  id: string;
  name: string;
  openAlexId: string | null;
  ror: string | null;
  countryCode: string | null;
  type: string | null;
  city: string | null;
  website: string | null;
  logoUrl: string | null;
  professorCount: number;
  studentCount: number;
  profile: InstituteProfile | null;
}

interface Professor {
  id: string;
  name: string;
  image: string | null;
  institution: string | null;
  department: string | null;
  worksCount: number;
  citedByCount: number;
}

interface Student {
  id: string;
  name: string;
  image: string | null;
  institution: string | null;
  department: string | null;
  degree: string | null;
  major: string | null;
}

type Tab = "overview" | "professors" | "students" | "projects";

export function InstituteDetail({ institute }: { institute: InstituteData }) {
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [professors, setProfessors] = useState<Professor[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [profLoading, setProfLoading] = useState(false);
  const [studLoading, setStudLoading] = useState(false);
  const [profSearch, setProfSearch] = useState("");
  const [studSearch, setStudSearch] = useState("");
  const [profPage, setProfPage] = useState(1);
  const [studPage, setStudPage] = useState(1);
  const [profTotal, setProfTotal] = useState(0);
  const [studTotal, setStudTotal] = useState(0);

  const logo = institute.profile?.logoUrl || institute.logoUrl;
  const banner = institute.profile?.bannerUrl;
  const website = institute.profile?.website || institute.website;

  const fetchProfessors = useCallback(
    async (page: number, search: string) => {
      setProfLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: "20",
        });
        if (search.length >= 2) params.set("q", search);
        const res = await fetch(
          `/api/institutes/${institute.id}/professors?${params}`
        );
        const data = await res.json();
        setProfessors(data.professors || []);
        setProfTotal(data.pagination?.total || 0);
      } catch {
        setProfessors([]);
      } finally {
        setProfLoading(false);
      }
    },
    [institute.id]
  );

  const fetchStudents = useCallback(
    async (page: number, search: string) => {
      setStudLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: "20",
        });
        if (search.length >= 2) params.set("q", search);
        const res = await fetch(
          `/api/institutes/${institute.id}/students?${params}`
        );
        const data = await res.json();
        setStudents(data.students || []);
        setStudTotal(data.pagination?.total || 0);
      } catch {
        setStudents([]);
      } finally {
        setStudLoading(false);
      }
    },
    [institute.id]
  );

  useEffect(() => {
    if (activeTab === "professors") {
      fetchProfessors(profPage, profSearch);
    }
  }, [activeTab, profPage, profSearch, fetchProfessors]);

  useEffect(() => {
    if (activeTab === "students") {
      fetchStudents(studPage, studSearch);
    }
  }, [activeTab, studPage, studSearch, fetchStudents]);

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    {
      key: "overview",
      label: "Overview",
      icon: <Building2 className="h-4 w-4" />,
    },
    {
      key: "professors",
      label: "Professors",
      icon: <Users className="h-4 w-4" />,
    },
    {
      key: "students",
      label: "Students",
      icon: <GraduationCap className="h-4 w-4" />,
    },
    {
      key: "projects",
      label: "Projects",
      icon: <FolderKanban className="h-4 w-4" />,
    },
  ];

  const initials = institute.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="max-w-5xl mx-auto">
      {/* Banner / Header */}
      <div className="relative">
        {banner ? (
          <div className="h-48 rounded-t-2xl overflow-hidden">
            <img
              src={banner}
              alt=""
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="h-48 rounded-t-2xl bg-gradient-to-r from-zinc-800 to-zinc-600" />
        )}
        <div className="absolute -bottom-12 left-8">
          <div className="h-24 w-24 rounded-2xl bg-white border-4 border-white shadow-lg flex items-center justify-center overflow-hidden">
            {logo ? (
              <img
                src={logo}
                alt={institute.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-zinc-800 to-zinc-600 flex items-center justify-center">
                <span className="text-xl font-bold text-white">
                  {initials}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Name & basic info */}
      <div className="bg-white border border-zinc-200 border-t-0 rounded-b-2xl px-8 pt-16 pb-6">
        <h1 className="text-2xl font-bold text-zinc-900">{institute.name}</h1>
        <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-zinc-500">
          {institute.type && (
            <span className="inline-flex items-center gap-1 capitalize">
              <Building2 className="h-3.5 w-3.5" />
              {institute.type}
            </span>
          )}
          {(institute.city || institute.countryCode) && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {[institute.city, institute.countryCode]
                .filter(Boolean)
                .join(", ")}
            </span>
          )}
          {website && (
            <a
              href={
                website.startsWith("http") ? website : `https://${website}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-zinc-600 hover:text-zinc-900 transition-colors"
            >
              <Globe className="h-3.5 w-3.5" />
              Website
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>

        {/* Stats */}
        <div className="flex items-center gap-8 mt-5">
          <div className="text-center">
            <p className="text-2xl font-bold text-zinc-800">
              {institute.professorCount}
            </p>
            <p className="text-sm text-zinc-500">Professors</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-zinc-800">
              {institute.studentCount}
            </p>
            <p className="text-sm text-zinc-500">Students</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 border-b border-zinc-200">
        <nav className="flex">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.key
                  ? "border-zinc-900 text-zinc-900"
                  : "border-transparent text-zinc-500 hover:text-zinc-700 hover:border-zinc-300"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab content */}
      <div className="mt-6">
        {activeTab === "overview" && (
          <OverviewTab institute={institute} />
        )}
        {activeTab === "professors" && (
          <ListTab
            type="professors"
            items={professors}
            loading={profLoading}
            search={profSearch}
            onSearch={(q) => {
              setProfSearch(q);
              setProfPage(1);
            }}
            page={profPage}
            total={profTotal}
            onPageChange={setProfPage}
          />
        )}
        {activeTab === "students" && (
          <ListTab
            type="students"
            items={students}
            loading={studLoading}
            search={studSearch}
            onSearch={(q) => {
              setStudSearch(q);
              setStudPage(1);
            }}
            page={studPage}
            total={studTotal}
            onPageChange={setStudPage}
          />
        )}
        {activeTab === "projects" && (
          <div className="bg-white rounded-2xl border border-zinc-200 py-16 text-center">
            <FolderKanban className="h-12 w-12 mx-auto text-zinc-300" />
            <p className="mt-4 text-lg font-medium text-zinc-500">
              Coming soon
            </p>
            <p className="mt-1 text-sm text-zinc-400">
              Projects will be available in a future update.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function OverviewTab({ institute }: { institute: InstituteData }) {
  const profile = institute.profile;

  return (
    <div className="space-y-6">
      {/* Description */}
      {profile?.description && (
        <div className="bg-white rounded-2xl border border-zinc-200 p-6">
          <h3 className="text-lg font-semibold text-zinc-900 mb-3">About</h3>
          <p className="text-sm text-zinc-600 leading-relaxed whitespace-pre-line">
            {profile.description}
          </p>
        </div>
      )}

      {/* Details grid */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-6">
        <h3 className="text-lg font-semibold text-zinc-900 mb-4">Details</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {institute.type && (
            <DetailItem
              icon={<Building2 className="h-4 w-4" />}
              label="Type"
              value={institute.type}
            />
          )}
          {(institute.city || institute.countryCode) && (
            <DetailItem
              icon={<MapPin className="h-4 w-4" />}
              label="Location"
              value={[institute.city, institute.countryCode]
                .filter(Boolean)
                .join(", ")}
            />
          )}
          {profile?.foundedYear && (
            <DetailItem
              icon={<Calendar className="h-4 w-4" />}
              label="Founded"
              value={String(profile.foundedYear)}
            />
          )}
          {institute.ror && (
            <DetailItem
              icon={<ExternalLink className="h-4 w-4" />}
              label="ROR"
              value={institute.ror}
            />
          )}
        </div>
      </div>

      {/* Contact info (from profile) */}
      {profile &&
        (profile.contactEmail ||
          profile.contactPhone ||
          profile.address) && (
          <div className="bg-white rounded-2xl border border-zinc-200 p-6">
            <h3 className="text-lg font-semibold text-zinc-900 mb-4">
              Contact
            </h3>
            <div className="space-y-3">
              {profile.contactEmail && (
                <div className="flex items-center gap-3 text-sm text-zinc-600">
                  <Mail className="h-4 w-4 text-zinc-400" />
                  <a
                    href={`mailto:${profile.contactEmail}`}
                    className="hover:text-zinc-900 transition-colors"
                  >
                    {profile.contactEmail}
                  </a>
                </div>
              )}
              {profile.contactPhone && (
                <div className="flex items-center gap-3 text-sm text-zinc-600">
                  <Phone className="h-4 w-4 text-zinc-400" />
                  {profile.contactPhone}
                </div>
              )}
              {profile.address && (
                <div className="flex items-center gap-3 text-sm text-zinc-600">
                  <MapPin className="h-4 w-4 text-zinc-400" />
                  {profile.address}
                </div>
              )}
            </div>
          </div>
        )}

      {/* Social links (from profile) */}
      {profile && (profile.linkedinUrl || profile.twitterUrl) && (
        <div className="bg-white rounded-2xl border border-zinc-200 p-6">
          <h3 className="text-lg font-semibold text-zinc-900 mb-4">
            Social Links
          </h3>
          <div className="flex items-center gap-4">
            {profile.linkedinUrl && (
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-100 text-sm text-zinc-700 hover:bg-zinc-200 transition-colors"
              >
                LinkedIn
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {profile.twitterUrl && (
              <a
                href={profile.twitterUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-100 text-sm text-zinc-700 hover:bg-zinc-200 transition-colors"
              >
                Twitter / X
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function DetailItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-zinc-400">{icon}</div>
      <div>
        <p className="text-xs text-zinc-400 uppercase tracking-wider font-medium">
          {label}
        </p>
        <p className="text-sm text-zinc-700 capitalize">{value}</p>
      </div>
    </div>
  );
}

function ListTab({
  type,
  items,
  loading,
  search,
  onSearch,
  page,
  total,
  onPageChange,
}: {
  type: "professors" | "students";
  items: Professor[] | Student[];
  loading: boolean;
  search: string;
  onSearch: (q: string) => void;
  page: number;
  total: number;
  onPageChange: (p: number) => void;
}) {
  const totalPages = Math.ceil(total / 20);

  return (
    <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden">
      {/* Search bar */}
      <div className="px-5 py-4 border-b border-zinc-100">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            placeholder={`Search ${type}...`}
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-300 focus:border-zinc-400"
          />
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="py-16 text-center">
          <Loader2 className="h-6 w-6 animate-spin text-zinc-400 mx-auto" />
          <p className="mt-2 text-sm text-zinc-500">Loading...</p>
        </div>
      ) : items.length > 0 ? (
        <div className="divide-y divide-zinc-100">
          {type === "professors"
            ? (items as Professor[]).map((p) => (
                <ProfessorRow
                  key={p.id}
                  id={p.id}
                  name={p.name}
                  image={p.image}
                  institution={p.institution}
                  department={p.department}
                  worksCount={p.worksCount}
                  citedByCount={p.citedByCount}
                />
              ))
            : (items as Student[]).map((s) => (
                <StudentRow
                  key={s.id}
                  id={s.id}
                  name={s.name}
                  image={s.image}
                  institution={s.institution}
                  department={s.department}
                  degree={s.degree}
                  major={s.major}
                />
              ))}
        </div>
      ) : (
        <div className="py-16 text-center">
          <p className="text-sm text-zinc-500">
            No {type} found{search ? ` for "${search}"` : ""}.
          </p>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="px-5 py-4 border-t border-zinc-100 flex items-center justify-between">
          <p className="text-sm text-zinc-500">
            {total} {type} total
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onPageChange(page - 1)}
              disabled={page <= 1}
              className="px-3 py-1.5 text-sm rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="text-sm text-zinc-500">
              {page} / {totalPages}
            </span>
            <button
              onClick={() => onPageChange(page + 1)}
              disabled={page >= totalPages}
              className="px-3 py-1.5 text-sm rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
