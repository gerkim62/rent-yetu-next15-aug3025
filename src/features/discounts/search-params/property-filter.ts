import { parseAsStringLiteral } from "nuqs/server";
import { createLoader } from "nuqs/server";
import type { SearchParams } from "nuqs/server";
import { discountFiltersSchema } from "../schemas/filters";

export const discountFiltersSearchParams = {
  property: parseAsStringLiteral(["all"] as const).withDefault("all"),
};

const load = createLoader(discountFiltersSearchParams);

export const loadDiscountFiltersSearchParams = (searchParams: SearchParams) => {
  const loaded = load(searchParams);
  return discountFiltersSchema.parse(loaded);
};
