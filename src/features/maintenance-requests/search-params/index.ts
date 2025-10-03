import type { SearchParams } from "nuqs/server";
import {
  createLoader,
  createSerializer,
  parseAsString,
  parseAsInteger,
} from "nuqs/server";
import { paginationSearchParams } from "@/shared/search-params/pagination";
import { getMaintenanceRequestsSchema } from "../schemas/get-maintenance-requests";

export const maintenanceRequestsFiltersSearchParams = {
  q: parseAsString.withDefault(""),
  status: parseAsString,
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
