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
  console.log("Loading search params:", searchParams);
  const loaded = load(searchParams);
  console.log("Loaded search params:", loaded);

  return SearchQuerySchema.parse(loaded);
};
export const serializeSearchQuerySearchParams = createSerializer(SearchQuerySearchParams);
