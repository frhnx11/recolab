import { Globe, Linkedin, Twitter, ExternalLink, BookOpen, Layers } from "lucide-react";

interface ResearchTopic {
  id: string;
  displayName: string;
  count: number;
  field: string;
  subfield: string;
  domain: string;
}

interface OverviewTabProps {
  bio: string | null;
  researchAreas: string[];
  website: string | null;
  linkedinUrl: string | null;
  twitterUrl: string | null;
  googleScholarId: string | null;
  researchTopics: ResearchTopic[];
}

export function OverviewTab({
  bio,
  researchAreas,
  website,
  linkedinUrl,
  twitterUrl,
  googleScholarId,
  researchTopics,
}: OverviewTabProps) {
  const hasLinks = website || linkedinUrl || twitterUrl || googleScholarId;

  return (
    <div className="space-y-8">
      {/* Bio */}
      {bio && (
        <section>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 uppercase tracking-wider mb-4">
            <span className="h-px flex-1 bg-zinc-200" />
            <span>About</span>
            <span className="h-px flex-1 bg-zinc-200" />
          </h2>
          <p className="text-zinc-600 leading-relaxed text-base">{bio}</p>
        </section>
      )}

      {/* Research Topics */}
      {researchTopics.length > 0 && (
        <section>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 uppercase tracking-wider mb-4">
            <span className="h-px flex-1 bg-zinc-200" />
            <span>Research Topics</span>
            <span className="h-px flex-1 bg-zinc-200" />
          </h2>
          <div className="grid gap-3">
            {researchTopics.map((topic, index) => (
              <div
                key={topic.id}
                className="group relative bg-zinc-50 hover:bg-white border border-zinc-100 hover:border-zinc-200 rounded-xl p-4 transition-all duration-200 hover:shadow-sm"
              >
                <div className="flex items-center gap-4">
                  {/* Rank indicator */}
                  <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-zinc-200 group-hover:bg-zinc-900 flex items-center justify-center transition-colors duration-200">
                    <span className="text-sm font-bold text-zinc-600 group-hover:text-white transition-colors">
                      {index + 1}
                    </span>
                  </div>

                  {/* Topic info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-zinc-900 group-hover:text-zinc-800">
                      {topic.displayName}
                    </h3>
                    <div className="mt-1 flex items-center gap-2 text-sm text-zinc-500">
                      <Layers className="h-3.5 w-3.5 flex-shrink-0" />
                      <span className="truncate">
                        {topic.subfield}
                        <span className="mx-1.5 text-zinc-300">|</span>
                        {topic.field}
                      </span>
                    </div>
                  </div>

                  {/* Paper count badge */}
                  <div className="flex-shrink-0 flex items-center gap-2 px-3 py-1.5 bg-white border border-zinc-200 rounded-full group-hover:border-zinc-300 transition-colors">
                    <BookOpen className="h-3.5 w-3.5 text-zinc-500" />
                    <span className="text-sm font-semibold text-zinc-700">
                      {topic.count}
                    </span>
                    <span className="text-xs text-zinc-400">papers</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Research Areas (manual/custom) */}
      {researchAreas.length > 0 && (
        <section>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 uppercase tracking-wider mb-4">
            <span className="h-px flex-1 bg-zinc-200" />
            <span>Research Areas</span>
            <span className="h-px flex-1 bg-zinc-200" />
          </h2>
          <div className="flex flex-wrap gap-2">
            {researchAreas.map((area, i) => (
              <span
                key={i}
                className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-full text-sm font-medium transition-colors cursor-default"
              >
                {area}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Links */}
      {hasLinks && (
        <section>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-900 uppercase tracking-wider mb-4">
            <span className="h-px flex-1 bg-zinc-200" />
            <span>Links</span>
            <span className="h-px flex-1 bg-zinc-200" />
          </h2>
          <div className="flex flex-wrap gap-3">
            {website && (
              <a
                href={website}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2.5 px-4 py-2.5 bg-white border border-zinc-200 rounded-xl text-sm font-medium text-zinc-700 hover:bg-zinc-50 hover:border-zinc-300 hover:shadow-sm transition-all duration-200"
              >
                <div className="p-1 rounded-md bg-zinc-100 group-hover:bg-zinc-200 transition-colors">
                  <Globe className="h-4 w-4 text-zinc-600" />
                </div>
                Website
                <ExternalLink className="h-3.5 w-3.5 text-zinc-400 group-hover:text-zinc-600 transition-colors" />
              </a>
            )}
            {linkedinUrl && (
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2.5 px-4 py-2.5 bg-white border border-zinc-200 rounded-xl text-sm font-medium text-zinc-700 hover:bg-zinc-50 hover:border-zinc-300 hover:shadow-sm transition-all duration-200"
              >
                <div className="p-1 rounded-md bg-zinc-100 group-hover:bg-zinc-200 transition-colors">
                  <Linkedin className="h-4 w-4 text-zinc-600" />
                </div>
                LinkedIn
                <ExternalLink className="h-3.5 w-3.5 text-zinc-400 group-hover:text-zinc-600 transition-colors" />
              </a>
            )}
            {twitterUrl && (
              <a
                href={twitterUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2.5 px-4 py-2.5 bg-white border border-zinc-200 rounded-xl text-sm font-medium text-zinc-700 hover:bg-zinc-50 hover:border-zinc-300 hover:shadow-sm transition-all duration-200"
              >
                <div className="p-1 rounded-md bg-zinc-100 group-hover:bg-zinc-200 transition-colors">
                  <Twitter className="h-4 w-4 text-zinc-600" />
                </div>
                Twitter
                <ExternalLink className="h-3.5 w-3.5 text-zinc-400 group-hover:text-zinc-600 transition-colors" />
              </a>
            )}
            {googleScholarId && (
              <a
                href={`https://scholar.google.com/citations?user=${googleScholarId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2.5 px-4 py-2.5 bg-white border border-zinc-200 rounded-xl text-sm font-medium text-zinc-700 hover:bg-zinc-50 hover:border-zinc-300 hover:shadow-sm transition-all duration-200"
              >
                <div className="p-1 rounded-md bg-zinc-100 group-hover:bg-zinc-200 transition-colors">
                  <svg className="h-4 w-4 text-zinc-600" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M5.242 13.769L0 9.5 12 0l12 9.5-5.242 4.269C17.548 11.249 14.978 9.5 12 9.5c-2.977 0-5.548 1.748-6.758 4.269zM12 10a7 7 0 1 0 0 14 7 7 0 0 0 0-14z" />
                  </svg>
                </div>
                Google Scholar
                <ExternalLink className="h-3.5 w-3.5 text-zinc-400 group-hover:text-zinc-600 transition-colors" />
              </a>
            )}
          </div>
        </section>
      )}

      {/* Empty state */}
      {!bio && researchAreas.length === 0 && !hasLinks && researchTopics.length === 0 && (
        <div className="text-center py-16">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-zinc-100 mb-4">
            <BookOpen className="h-8 w-8 text-zinc-400" />
          </div>
          <p className="text-zinc-500 font-medium">No additional information available.</p>
          <p className="text-zinc-400 text-sm mt-1">Research data will appear here once imported.</p>
        </div>
      )}
    </div>
  );
}
