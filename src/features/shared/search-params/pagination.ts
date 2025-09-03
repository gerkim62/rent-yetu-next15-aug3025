import type { ParserBuilder, SearchParams } from "nuqs/server";
import { createLoader, createSerializer, parseAsInteger } from "nuqs/server";
import { PaginationInput, PaginationInputSchema } from "../schemas/pagination";

type PaginationSearchParams = {
  [K in keyof PaginationInput]: ParserBuilder<NonNullable<PaginationInput[K]>>;
};

export const paginationSearchParams: PaginationSearchParams = {
  page: parseAsInteger.withDefault(1),
  limit: parseAsInteger.withDefault(10),
};

const load = createLoader(paginationSearchParams);
export const loadPaginationSearchParams = (searchParams: SearchParams) => {
  const loaded = load(searchParams);

  return PaginationInputSchema.parse(loaded);
};
export const serializePaginationSearchParams = createSerializer(
  paginationSearchParams
);
