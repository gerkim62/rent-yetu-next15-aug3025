import type { ParserBuilder, SearchParams } from "nuqs/server";
import { createLoader, parseAsInteger } from "nuqs/server";
import { PaginationInput, PaginationInputSchema } from "../schemas/pagination";

type PaginationSearchParams = {
  [K in keyof PaginationInput]: ParserBuilder<NonNullable<PaginationInput[K]>>;
};

export const paginationSearchParams: PaginationSearchParams = {
  page: parseAsInteger.withDefault(1),
  limit: parseAsInteger,
};

export const loadPaginationSearchParams = (searchParams: SearchParams) => {
  const loader = createLoader(paginationSearchParams);
  const loaded = loader(searchParams);
  return PaginationInputSchema.parse(loaded);
};
