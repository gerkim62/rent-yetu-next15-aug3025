import type { ParserBuilder, SearchParams } from "nuqs/server";
import {
  createLoader,
  createParser,
  createSerializer,
  parseAsString,
  parseAsStringEnum,
} from "nuqs/server";
import { UnitsFilterInput, unitsFilterSchema } from "./schemas/filters";

type UnitsSearchParams = {
  [K in keyof UnitsFilterInput]: ParserBuilder<
    NonNullable<UnitsFilterInput[K]>
  >;
};

export const unitsSearchParams = {
  // @ts-expect-error this is bullshit from nuqs, it does not properly infer the type here
  property: createParser<number | "all">({
    parse: (value: string | string[] | undefined): number | "all" => {
      if (value == null) return "all";
      const single = Array.isArray(value) ? value[0] : value;
      // accept numeric-like strings, else "all"
      const maybeNum = Number(single);
      if (!Number.isNaN(maybeNum) && single?.trim() !== "") return maybeNum;
      return "all";
    },
    serialize: (value) => (value === "all" ? "all" : String(value)),
  }).withDefault("all"),
  search: parseAsString.withDefault(""),
  status: parseAsStringEnum(["occupied", "vacant", "all"] as const).withDefault(
    "all"
  ),
} satisfies UnitsSearchParams;

const load = createLoader(unitsSearchParams);
export const loadUnitsSearchParams = (searchParams: SearchParams) => {
  const loaded = load(searchParams);

  return unitsFilterSchema.parse(loaded);
};
export const serializeUnitsSearchParams = createSerializer(unitsSearchParams);
