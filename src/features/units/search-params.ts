import type { ParserBuilder, SearchParams } from "nuqs/server";
import {
  createLoader,
  createSerializer,
  parseAsInteger,
  parseAsString,
  parseAsStringEnum,
  createParser,
} from "nuqs/server";
import { UnitsFilterInput, unitsFilterSchema } from "./schemas/filters";

type UnitsSearchParams = {
  [K in keyof UnitsFilterInput]: ParserBuilder<
    NonNullable<UnitsFilterInput[K]>
  >;
};

export const unitsSearchParams = {
  property: createParser<{} | null>({
    parse: (value: string | string[] | undefined): number | "all" | null => {
      if (!value) return "all";
      //   @ts-expect-error during usage of includes
      if ((["string", "number", "bigint"] as const).includes(typeof value))
        return parseAsInteger.parse(value.toString());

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
