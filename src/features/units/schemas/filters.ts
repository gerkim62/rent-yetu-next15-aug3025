import z from "zod";

export const unitsFilterSchema = z.object({
  search: z.string().catch(""),
  status: z.enum(["occupied", "vacant", "all"]).catch("all"),
  property: z.union([z.coerce.number(), z.literal("all")]).catch("all"),
});

export type UnitsFilterInput = z.input<typeof unitsFilterSchema>;
