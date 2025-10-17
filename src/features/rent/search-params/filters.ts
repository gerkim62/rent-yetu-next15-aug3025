import type { ParserBuilder, SearchParams } from "nuqs/server";
import { createLoader, createSerializer, parseAsString } from "nuqs/server";
import { RentFilters, rentFiltersSchema } from "../schemas/filters";

type RentSearchParams = {
  [K in keyof RentFilters]: ParserBuilder<NonNullable<RentFilters[K]>>;
};

export const rentSearchParams = {
  property: parseAsString.withDefault("all"),
  q: parseAsString.withDefault(""),
} satisfies RentSearchParams;

const load = createLoader(rentSearchParams);
export const loadRentFiltersSearchParams = (searchParams: SearchParams) => {
  const loaded = load(searchParams);
  return rentFiltersSchema.parse(loaded);
};
export const serializeRentFiltersSearchParams =
  createSerializer(rentSearchParams);
