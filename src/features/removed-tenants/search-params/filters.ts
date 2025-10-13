import type { ParserBuilder, SearchParams } from "nuqs/server";
import { createLoader, createSerializer } from "nuqs/server";
import {
  RemovedTenantFilters,
  removedTenantFiltersSchema,
} from "../schemas/filters";

type RemovedTenantsSearchParams = {
  [K in keyof RemovedTenantFilters]: ParserBuilder<
    NonNullable<RemovedTenantFilters[K]>
  >;
};

export const removedTenantsSearchParams = {
  // No filters for now
} satisfies RemovedTenantsSearchParams;

const load = createLoader(removedTenantsSearchParams);
export const loadRemovedTenantsFiltersSearchParams = (
  searchParams: SearchParams
) => {
  const loaded = load(searchParams);
  return removedTenantFiltersSchema.parse(loaded);
};
export const serializeRemovedTenantsFiltersSearchParams = createSerializer(
  removedTenantsSearchParams
);
