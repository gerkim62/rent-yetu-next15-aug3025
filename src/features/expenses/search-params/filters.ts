import type { ParserBuilder, SearchParams } from "nuqs/server";
import { createLoader, createSerializer, parseAsString } from "nuqs/server";
import { GetExpensesInput, getExpensesSchema } from "../schemas/get-expenses";

type ExpensesFiltersSearchParams = {
  [K in keyof GetExpensesInput]: ParserBuilder<
    NonNullable<GetExpensesInput[K]>
  >;
};

export const expensesFiltersSearchParams = {
  q: parseAsString.withDefault(""),
  addedBy: parseAsString.withDefault(""),
} satisfies ExpensesFiltersSearchParams;

const load = createLoader(expensesFiltersSearchParams);
export const loadExpensesFiltersSearchParams = (searchParams: SearchParams) => {
  const loaded = load(searchParams);
  return getExpensesSchema.parse(loaded);
};
export const serializeExpensesFiltersSearchParams = createSerializer(
  expensesFiltersSearchParams
);
