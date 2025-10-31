import type { SearchParams } from "nuqs/server";
import {
  createLoader,
  createSerializer,
  parseAsInteger,
  parseAsString,
} from "nuqs/server";
import { getDiscountsSchema } from "../schemas/get-discounts";

export const discountsFiltersSearchParams = {
  q: parseAsString.withDefault(""),
  propertyId: parseAsString.withDefault(""),
  tenantStatus: parseAsString.withDefault("active"),
  page: parseAsInteger.withDefault(1),
  limit: parseAsInteger.withDefault(10),
};

const load = createLoader(discountsFiltersSearchParams);
export const loadDiscountsFiltersSearchParams = (
  searchParams: SearchParams
) => {
  const loaded = load(searchParams);
  return getDiscountsSchema.parse(loaded);
};
export const serializeDiscountsFiltersSearchParams = createSerializer(
  discountsFiltersSearchParams
);
