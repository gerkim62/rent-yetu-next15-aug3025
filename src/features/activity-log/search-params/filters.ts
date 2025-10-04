import type { ParserBuilder, SearchParams } from "nuqs/server";
import {
  createLoader,
  createSerializer,
  parseAsString,
  parseAsStringEnum,
} from "nuqs/server";
import { ActivityStatus } from "@prisma/client";
import {
  ActivityLogFilters,
  activityLogFiltersSchema,
} from "../schemas/filters";
import { SearchQuerySearchParams } from "@/shared/search-params/search-query";

type ActivityLogSearchParams = {
  [K in keyof ActivityLogFilters]: ParserBuilder<
    NonNullable<ActivityLogFilters[K]>
  >;
};

export const activityLogSearchParams = {
  status: parseAsStringEnum([
    "unspecified",
    ...Object.values(ActivityStatus),
  ] as const).withDefault("unspecified"),
  entityType: parseAsString.withDefault("unspecified"),
  userId: parseAsString.withDefault("unspecified"),
  ...SearchQuerySearchParams,
} satisfies ActivityLogSearchParams;

const load = createLoader(activityLogSearchParams);
export const loadActivityLogFiltersSearchParams = (
  searchParams: SearchParams
) => {
  const loaded = load(searchParams);

  return activityLogFiltersSchema.parse(loaded);
};
export const serializeActivityLogFiltersSearchParams = createSerializer(
  activityLogSearchParams
);
