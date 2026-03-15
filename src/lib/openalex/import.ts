import type {
  OpenAlexAuthor,
  OpenAlexWork,
  ImportedPublication,
  ImportedAffiliation,
} from "./types";

export interface ImportedTopic {
  openAlexId: string;
  name: string;
  count: number;
  subfield: string;
  subfieldId: string;
  field: string;
  fieldId: string;
  domain: string;
  domainId: string;
}

/**
 * Convert OpenAlex inverted index abstract to plain text
 */
function invertedIndexToText(
  invertedIndex: Record<string, number[]> | null
): string | null {
  if (!invertedIndex) return null;

  const words: Array<[string, number]> = [];

  for (const [word, positions] of Object.entries(invertedIndex)) {
    for (const position of positions) {
      words.push([word, position]);
    }
  }

  words.sort((a, b) => a[1] - b[1]);
  return words.map(([word]) => word).join(" ");
}

/**
 * Transform OpenAlex author data for database storage
 */
export function transformAuthorData(author: OpenAlexAuthor) {
  return {
    openAlexId: author.id,
    name: author.display_name,
    nameAlternatives: author.display_name_alternatives,
    orcidId: author.orcid?.replace("https://orcid.org/", "") || null,
    scopusId: author.ids.scopus || null,
    worksCount: author.works_count,
    citedByCount: author.cited_by_count,
    hIndex: author.summary_stats.h_index,
    i10Index: author.summary_stats.i10_index,
    twoYearMeanCitedness: author.summary_stats["2yr_mean_citedness"],
    institution:
      author.last_known_institutions?.[0]?.display_name || null,
    openAlexData: author,
  };
}

/**
 * Transform OpenAlex affiliations for database storage
 */
export function transformAffiliations(
  author: OpenAlexAuthor
): ImportedAffiliation[] {
  if (!author.affiliations) return [];
  return author.affiliations.map((affiliation) => ({
    institutionName: affiliation.institution.display_name,
    institutionOpenAlexId: affiliation.institution.id,
    ror: affiliation.institution.ror,
    countryCode: affiliation.institution.country_code,
    type: affiliation.institution.type,
    years: affiliation.years.sort((a, b) => b - a), // Sort descending
  }));
}

interface OpenAlexAuthorTopic {
  id: string;
  display_name: string;
  count: number;
  subfield: {
    id: string;
    display_name: string;
  };
  field: {
    id: string;
    display_name: string;
  };
  domain: {
    id: string;
    display_name: string;
  };
}

/**
 * Transform OpenAlex author topics for database storage
 */
export function transformTopics(author: OpenAlexAuthor): ImportedTopic[] {
  // Topics are in the raw author data
  const authorWithTopics = author as OpenAlexAuthor & { topics?: OpenAlexAuthorTopic[] };
  if (!authorWithTopics.topics) return [];

  return authorWithTopics.topics.map((topic) => ({
    openAlexId: topic.id,
    name: topic.display_name,
    count: topic.count,
    subfield: topic.subfield.display_name,
    subfieldId: topic.subfield.id,
    field: topic.field.display_name,
    fieldId: topic.field.id,
    domain: topic.domain.display_name,
    domainId: topic.domain.id,
  }));
}

/**
 * Transform OpenAlex work to our Publication format
 */
export function transformWork(work: OpenAlexWork): ImportedPublication {
  return {
    openAlexId: work.id,
    doi: work.doi?.replace("https://doi.org/", "") || null,
    title: work.title || work.display_name,
    abstract: invertedIndexToText(work.abstract_inverted_index),
    publicationDate: work.publication_date
      ? new Date(work.publication_date)
      : null,
    publicationYear: work.publication_year,
    type: work.type,
    citedByCount: work.cited_by_count,
    fwci: work.fwci,
    journalName: work.primary_location?.source?.display_name || null,
    journalOpenAlexId: work.primary_location?.source?.id || null,
    isOpenAccess: work.open_access.is_oa,
    oaUrl: work.open_access.oa_url,
    topics: work.topics.slice(0, 5).map((topic) => ({
      name: topic.display_name,
      field: topic.field.display_name,
      score: topic.score,
    })),
    keywords: work.keywords.slice(0, 10).map((k) => k.keyword).filter((k): k is string => k !== undefined && k !== null),
    coauthors: work.authorships
      .filter((a) => a.author.id !== work.id) // Exclude self
      .slice(0, 20) // Limit to first 20 coauthors
      .map((authorship) => ({
        name: authorship.author.display_name,
        openAlexId: authorship.author.id,
        institutions: authorship.institutions.map((i) => i.display_name),
      })),
  };
}

/**
 * Transform array of OpenAlex works
 */
export function transformWorks(works: OpenAlexWork[]): ImportedPublication[] {
  return works.map(transformWork);
}
