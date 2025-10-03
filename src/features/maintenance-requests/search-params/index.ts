import type { SearchParams } from "nuqs/server";
import {
  createLoader,
  createSerializer,
  parseAsString,
  parseAsInteger,
  parseAsStringEnum,
} from "nuqs/server";
import { paginationSearchParams } from "@/shared/search-params/pagination";
import { getMaintenanceRequestsSchema } from "../schemas/get-maintenance-requests";

export const maintenanceRequestsFiltersSearchParams = {
  q: parseAsString.withDefault(""),
  status: parseAsStringEnum([
    "unspecified",
    "PENDING",
    "IN_PROGRESS",
    "COMPLETED",
    "CANCELLED",
  ] as const).withDefault("unspecified"),
  propertyId: parseAsInteger,
  unitId: parseAsInteger,
  ...paginationSearchParams,
};

const load = createLoader(maintenanceRequestsFiltersSearchParams);
export const loadMaintenanceRequestsFiltersSearchParams = (
  searchParams: SearchParams
) => {
  const loaded = load(searchParams);
  return getMaintenanceRequestsSchema.parse(loaded);
};
export const serializeMaintenanceRequestsFiltersSearchParams = createSerializer(
  maintenanceRequestsFiltersSearchParams
);
