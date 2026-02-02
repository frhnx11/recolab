import { Building2, MapPin, Calendar } from "lucide-react";

interface Affiliation {
  id: string;
  institutionName: string;
  countryCode: string | null;
  type: string | null;
  years: number[];
}

interface AffiliationsTabProps {
  affiliations: Affiliation[];
}

function getYearRange(years: number[]): string {
  if (years.length === 0) return "";
  const sorted = [...years].sort((a, b) => b - a);
  const max = sorted[0];
  const min = sorted[sorted.length - 1];
  if (max === min) return max.toString();
  return `${min} - ${max}`;
}

function getCountryName(code: string | null): string {
  if (!code) return "";
  const names: Record<string, string> = {
    IN: "India",
    JP: "Japan",
    GB: "United Kingdom",
    US: "United States",
    SE: "Sweden",
    DE: "Germany",
    FR: "France",
    CN: "China",
    AU: "Australia",
    CA: "Canada",
    IT: "Italy",
    ES: "Spain",
    NL: "Netherlands",
    CH: "Switzerland",
    KR: "South Korea",
    BR: "Brazil",
    SG: "Singapore",
  };
  return names[code] || code;
}

export function AffiliationsTab({ affiliations }: AffiliationsTabProps) {
  // Sort by most recent year
  const sortedAffiliations = [...affiliations].sort((a, b) => {
    const maxA = Math.max(...a.years);
    const maxB = Math.max(...b.years);
    return maxB - maxA;
  });

  if (sortedAffiliations.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-zinc-100 mb-4">
          <Building2 className="h-8 w-8 text-zinc-400" />
        </div>
        <p className="text-zinc-500 font-medium">No affiliations found</p>
        <p className="text-zinc-400 text-sm mt-1">
          Affiliation history will appear here once imported.
        </p>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Timeline line */}
      <div className="absolute left-[19px] top-6 bottom-6 w-0.5 bg-gradient-to-b from-zinc-300 via-zinc-200 to-zinc-100" />

      {/* Affiliation items */}
      <div className="space-y-4">
        {sortedAffiliations.map((affiliation, index) => {
          const isFirst = index === 0;
          const yearRange = getYearRange(affiliation.years);
          const country = getCountryName(affiliation.countryCode);

          return (
            <div key={affiliation.id} className="relative pl-12 group">
              {/* Timeline dot */}
              <div
                className={`absolute left-2.5 top-6 w-4 h-4 rounded-full border-[3px] transition-all duration-200 ${
                  isFirst
                    ? "bg-zinc-900 border-zinc-900 shadow-md"
                    : "bg-white border-zinc-300 group-hover:border-zinc-400"
                }`}
              />

              {/* Content card */}
              <div className="bg-white border border-zinc-200/80 rounded-xl p-5 hover:border-zinc-300 hover:shadow-sm transition-all duration-200">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  {/* Institution info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-zinc-900 text-lg leading-tight">
                      {affiliation.institutionName}
                    </h3>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                      {country && (
                        <span className="flex items-center gap-1.5 text-sm text-zinc-500">
                          <MapPin className="h-4 w-4 flex-shrink-0" />
                          {country}
                        </span>
                      )}
                      {affiliation.type && (
                        <span className="flex items-center gap-1.5 text-sm text-zinc-500">
                          <Building2 className="h-4 w-4 flex-shrink-0" />
                          <span className="capitalize">
                            {affiliation.type.replace(/_/g, " ")}
                          </span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Year range badge */}
                  <div className="flex-shrink-0">
                    <div className="inline-flex flex-col items-end">
                      <span className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-100 rounded-xl">
                        <Calendar className="h-4 w-4 text-zinc-500" />
                        <span className="text-sm font-semibold text-zinc-800">
                          {yearRange}
                        </span>
                      </span>
                      <span className="mt-1.5 text-xs text-zinc-400 pr-1">
                        {affiliation.years.length} year
                        {affiliation.years.length !== 1 ? "s" : ""} of activity
                      </span>
                    </div>
                  </div>
                </div>

                {/* Current indicator */}
                {isFirst && (
                  <div className="mt-4 pt-4 border-t border-zinc-100">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-zinc-900 text-white rounded-full text-xs font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      Current Affiliation
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
