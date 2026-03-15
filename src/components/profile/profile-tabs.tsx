"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { OverviewTab } from "./overview-tab";
import { PublicationsTab } from "./publications-tab";
import { AffiliationsTab } from "./affiliations-tab";
import { User, FileText, Building2 } from "lucide-react";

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

interface Affiliation {
  id: string;
  institutionName: string;
  countryCode: string | null;
  type: string | null;
  years: number[];
}

interface ResearchTopic {
  id: string;
  displayName: string;
  count: number;
  field: string;
  subfield: string;
  domain: string;
}

interface ProfileTabsProps {
  bio: string | null;
  researchAreas: string[];
  website: string | null;
  linkedinUrl: string | null;
  twitterUrl: string | null;
  googleScholarId: string | null;
  publications: Publication[];
  affiliations: Affiliation[];
  researchTopics: ResearchTopic[];
}

type Tab = "overview" | "publications" | "affiliations";

const tabs: { id: Tab; label: string; icon: typeof User }[] = [
  { id: "overview", label: "Overview", icon: User },
  { id: "publications", label: "Publications", icon: FileText },
  { id: "affiliations", label: "Affiliations", icon: Building2 },
];

export function ProfileTabs({
  bio,
  researchAreas,
  website,
  linkedinUrl,
  twitterUrl,
  googleScholarId,
  publications,
  affiliations,
  researchTopics,
}: ProfileTabsProps) {
  const [activeTab, setActiveTab] = useState<Tab>("overview");

  const getCount = (tabId: Tab) => {
    if (tabId === "publications") return publications.length;
    if (tabId === "affiliations") return affiliations.length;
    return null;
  };

  return (
    <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-sm overflow-hidden">
      {/* Tab navigation */}
      <div className="border-b border-zinc-200 bg-zinc-50/50 px-6">
        <nav className="flex -mb-px">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const count = getCount(tab.id);
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "relative flex-1 flex items-center justify-center gap-2 px-4 py-4 text-sm font-medium transition-all duration-200",
                  isActive
                    ? "text-zinc-900"
                    : "text-zinc-500 hover:text-zinc-700"
                )}
              >
                <Icon className={cn("h-4 w-4", isActive ? "text-zinc-900" : "text-zinc-400")} />
                {tab.label}
                {count !== null && (
                  <span
                    className={cn(
                      "ml-1 px-2 py-0.5 rounded-full text-xs font-medium transition-colors",
                      isActive
                        ? "bg-zinc-900 text-white"
                        : "bg-zinc-200 text-zinc-600"
                    )}
                  >
                    {count}
                  </span>
                )}
                {/* Active indicator */}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-px h-0.5 bg-zinc-900" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab content */}
      <div className="p-6">
        {activeTab === "overview" && (
          <OverviewTab
            bio={bio}
            researchAreas={researchAreas}
            website={website}
            linkedinUrl={linkedinUrl}
            twitterUrl={twitterUrl}
            googleScholarId={googleScholarId}
            researchTopics={researchTopics}
          />
        )}
        {activeTab === "publications" && (
          <PublicationsTab publications={publications} />
        )}
        {activeTab === "affiliations" && (
          <AffiliationsTab affiliations={affiliations} />
        )}
      </div>
    </div>
  );
}
