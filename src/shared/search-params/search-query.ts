import type { ParserBuilder, SearchParams } from "nuqs/server";
import { createLoader, createSerializer } from "nuqs/server";
import { SearchQuery, SearchQuerySchema } from "../schemas/search";
import { parseAsString } from "nuqs/server";

type SearchQuerySearchParams = {
  [K in keyof SearchQuery]: ParserBuilder<NonNullable<SearchQuery[K]>>;
};

export const SearchQuerySearchParams: SearchQuerySearchParams = {
  q: parseAsString
};

const load = createLoader(SearchQuerySearchParams);
export const loadSearchQuerySearchParams = (searchParams: SearchParams) => {
  const loaded = load(searchParams);

  return SearchQuerySchema.parse(loaded);
};
export const serializeSearchQuerySearchParams = createSerializer(SearchQuerySearchParams);
