import type {
  OpenAlexAutocompleteResponse,
  OpenAlexAuthor,
  OpenAlexWorksResponse,
  AuthorSearchResult,
} from "./types";

const OPENALEX_BASE_URL = "https://api.openalex.org";
const MAILTO = "contact@recolab.com"; // For polite pool

function buildUrl(endpoint: string, params?: Record<string, string>): string {
  const url = new URL(endpoint, OPENALEX_BASE_URL);
  url.searchParams.set("mailto", MAILTO);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.set(key, value);
    });
  }
  return url.toString();
}

export async function searchAuthors(
  query: string
): Promise<AuthorSearchResult[]> {
  if (!query || query.length < 2) {
    return [];
  }

  // Use full authors endpoint with search parameter
  // The 'search' param searches across name AND affiliations for better results
  // e.g., "John Smith MIT" will find John Smith affiliated with MIT
  const url = buildUrl("/authors", {
    "search": query,
    "per-page": "10",
    "sort": "relevance_score:desc",
  });

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`OpenAlex API error: ${response.status}`);
  }

  const data: { results: OpenAlexAuthor[] } = await response.json();

  return data.results.map((author) => ({
    id: author.id.replace("https://openalex.org/", ""),
    openAlexId: author.id,
    name: author.display_name,
    institution: author.last_known_institutions?.[0]?.display_name || null,
    affiliations: (author.affiliations || []).map((aff) => ({
      name: aff.institution.display_name,
      years: aff.years || [],
    })),
    worksCount: author.works_count,
    citedByCount: author.cited_by_count,
    orcid: author.orcid?.replace("https://orcid.org/", "") || null,
  }));
}

export async function getAuthor(openAlexId: string): Promise<OpenAlexAuthor> {
  // Handle both full URLs and just IDs
  const id = openAlexId.includes("openalex.org")
    ? openAlexId
    : `https://openalex.org/${openAlexId}`;

  const url = buildUrl(`/authors/${encodeURIComponent(id)}`);

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`OpenAlex API error: ${response.status}`);
  }

  return response.json();
}

export async function getAuthorWorks(
  openAlexId: string,
  page: number = 1,
  perPage: number = 100
): Promise<OpenAlexWorksResponse> {
  // Extract the ID part
  const id = openAlexId.includes("openalex.org")
    ? openAlexId.split("/").pop()
    : openAlexId;

  const url = buildUrl("/works", {
    "filter": `author.id:${id}`,
    "page": page.toString(),
    "per-page": perPage.toString(),
    "sort": "cited_by_count:desc",
  });

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`OpenAlex API error: ${response.status}`);
  }

  return response.json();
}

export async function getAllAuthorWorks(
  openAlexId: string,
  maxWorks: number = 500
): Promise<OpenAlexWorksResponse["results"]> {
  const allWorks: OpenAlexWorksResponse["results"] = [];
  let page = 1;
  const perPage = 100;

  while (allWorks.length < maxWorks) {
    const response = await getAuthorWorks(openAlexId, page, perPage);
    allWorks.push(...response.results);

    if (
      response.results.length < perPage ||
      allWorks.length >= response.meta.count
    ) {
      break;
    }

    page++;

    // Small delay to be nice to the API
    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  return allWorks.slice(0, maxWorks);
}
