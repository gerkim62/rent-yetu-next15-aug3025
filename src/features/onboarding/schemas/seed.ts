

// import { z } from "zod";

// const SEED_DEFAULTS = {
//   MIN_COUNT: 1,
//   MAX_COUNT: 100,
// } as const;

// export const seedSchema = z.object({
//   propertiesCount: z
//     .number()
//     .int()
//     .min(SEED_DEFAULTS.MIN_COUNT, "Must create at least 1 property")
//     .max(SEED_DEFAULTS.MAX_COUNT, "Cannot create more than 100 properties"),
//   unitsPerProperty: z
//     .number()
//     .int()
//     .min(SEED_DEFAULTS.MIN_COUNT, "Must create at least 1 unit per property")
//     .max(
//       SEED_DEFAULTS.MAX_COUNT,
//       "Cannot create more than 100 units per property"
//     ),
//   tenantPercentage: z
//     .number()
//     .int()
//     .min(0, "Percentage cannot be negative")
//     .max(100, "Percentage cannot exceed 100"),
//   paymentsPerTenant: z
//     .number()
//     .int()
//     .min(0, "Cannot be negative")
//     .max(
//       SEED_DEFAULTS.MAX_COUNT,
//       "Cannot create more than 100 payments per tenant"
//     ),
//   expensesCount: z
//     .number()
//     .int()
//     .min(0, "Cannot be negative")
//     .max(SEED_DEFAULTS.MAX_COUNT, "Cannot create more than 100 expenses"),
//   discountPercentage: z
//     .number()
//     .int()
//     .min(0, "Percentage cannot be negative")
//     .max(100, "Percentage cannot exceed 100"),
// });

// export type SeedInput = z.infer<typeof seedSchema>;
