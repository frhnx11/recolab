// OpenAlex API Types

export interface OpenAlexAutocompleteResult {
  id: string;
  display_name: string;
  hint: string | null;
  cited_by_count: number;
  works_count: number;
  entity_type: "author";
  external_id: string | null;
}

export interface OpenAlexAutocompleteResponse {
  meta: {
    count: number;
    db_response_time_ms: number;
    page: number;
    per_page: number;
  };
  results: OpenAlexAutocompleteResult[];
}

export interface OpenAlexInstitution {
  id: string;
  ror: string | null;
  display_name: string;
  country_code: string | null;
  type: string | null;
  lineage?: string[];
}

export interface OpenAlexAffiliation {
  institution: {
    id: string;
    ror: string | null;
    display_name: string;
    country_code: string | null;
    type: string | null;
  };
  years: number[];
}

export interface OpenAlexAuthor {
  id: string;
  orcid: string | null;
  display_name: string;
  display_name_alternatives: string[];
  works_count: number;
  cited_by_count: number;
  summary_stats: {
    "2yr_mean_citedness": number;
    h_index: number;
    i10_index: number;
  };
  ids: {
    openalex: string;
    orcid: string | null;
    scopus: string | null;
    twitter: string | null;
    wikipedia: string | null;
  };
  affiliations: OpenAlexAffiliation[];
  last_known_institutions: OpenAlexInstitution[];
  works_api_url: string;
  counts_by_year: Array<{
    year: number;
    works_count: number;
    cited_by_count: number;
  }>;
  created_date: string;
  updated_date: string;
}

export interface OpenAlexAuthorship {
  author_position: string;
  author: {
    id: string;
    display_name: string;
    orcid: string | null;
  };
  institutions: Array<{
    id: string;
    display_name: string;
    ror: string | null;
    country_code: string | null;
    type: string | null;
  }>;
  is_corresponding: boolean;
}

export interface OpenAlexTopic {
  id: string;
  display_name: string;
  score: number;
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

export interface OpenAlexWork {
  id: string;
  doi: string | null;
  title: string;
  display_name: string;
  publication_year: number | null;
  publication_date: string | null;
  type: string;
  cited_by_count: number;
  fwci: number | null;
  is_retracted: boolean;
  is_paratext: boolean;
  abstract_inverted_index: Record<string, number[]> | null;
  authorships: OpenAlexAuthorship[];
  topics: OpenAlexTopic[];
  keywords: Array<{
    keyword: string;
    score: number;
  }>;
  primary_location: {
    source: {
      id: string;
      display_name: string;
      issn_l: string | null;
      type: string;
    } | null;
    is_oa: boolean;
    landing_page_url: string | null;
    pdf_url: string | null;
  } | null;
  open_access: {
    is_oa: boolean;
    oa_status: string;
    oa_url: string | null;
  };
  created_date: string;
  updated_date: string;
}

export interface OpenAlexWorksResponse {
  meta: {
    count: number;
    db_response_time_ms: number;
    page: number;
    per_page: number;
  };
  results: OpenAlexWork[];
}

// Transformed types for our app
export interface AuthorSearchResult {
  id: string;
  openAlexId: string;
  name: string;
  institution: string | null;
  affiliations: Array<{
    name: string;
    years: number[];
  }>;
  worksCount: number;
  citedByCount: number;
  orcid: string | null;
}

export interface ImportedPublication {
  openAlexId: string;
  doi: string | null;
  title: string;
  abstract: string | null;
  publicationDate: Date | null;
  publicationYear: number | null;
  type: string | null;
  citedByCount: number;
  fwci: number | null;
  journalName: string | null;
  journalOpenAlexId: string | null;
  isOpenAccess: boolean;
  oaUrl: string | null;
  topics: Array<{ name: string; field: string; score: number }>;
  keywords: string[];
  coauthors: Array<{
    name: string;
    openAlexId: string;
    institutions: string[];
  }>;
}

export interface ImportedAffiliation {
  institutionName: string;
  institutionOpenAlexId: string;
  ror: string | null;
  countryCode: string | null;
  type: string | null;
  years: number[];
}
