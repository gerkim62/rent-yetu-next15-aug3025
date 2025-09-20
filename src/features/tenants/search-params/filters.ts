import type { ParserBuilder, SearchParams } from "nuqs/server";
import {
    createLoader,
    createSerializer,
    parseAsStringEnum
} from "nuqs/server";
import { TenantFilters, tenantFiltersSchema } from "../schemas/filters";
type TenantsSearchParams = {
  [K in keyof TenantFilters]: ParserBuilder<NonNullable<TenantFilters[K]>>;
};

export const tenantsSearchParams = {
  withArrears: parseAsStringEnum([
    "unspecified",
    "true",
    "false",
  ] as const).withDefault("unspecified"),
} satisfies TenantsSearchParams;

const load = createLoader(tenantsSearchParams);
export const loadTenantsFiltersSearchParams = (searchParams: SearchParams) => {
  const loaded = load(searchParams);

  console.log("Loaded search params:", loaded);

  return tenantFiltersSchema.parse(loaded);
};
export const serializeTenantsFiltersSearchParams =
  createSerializer(tenantsSearchParams);
