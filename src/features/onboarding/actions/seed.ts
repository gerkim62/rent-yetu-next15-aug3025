// "use server";

// import actionClient from "@/lib/safe-action";
// import { authorize } from "@/lib/safe-action/middlewares";
// import { prisma } from "@/lib/prisma";
// import { logActivity } from "@/shared/server/logging";
// import { after } from "next/server";
// import { seedSchema } from "../schemas/seed";
// import { TransactionMethod, TransactionType } from "@prisma/client";
// import { startOfMonth, subMonths, addDays } from "date-fns";

// const LOCATION_POOL = [
//   "Downtown",
//   "Westlands",
//   "Kilimani",
//   "Lavington",
//   "Karen",
//   "Kileleshwa",
//   "Parklands",
//   "South B",
//   "South C",
//   "Eastleigh",
// ] as const;

// const PROPERTY_TYPES = [
//   "Apartments",
//   "Residence",
//   "Plaza",
//   "Court",
//   "Estate",
//   "Heights",
//   "View",
//   "Gardens",
// ] as const;

// const UNIT_PREFIXES = ["Unit", "Apt", "Room", "Suite", "Studio"] as const;

// const EXPENSE_DESCRIPTIONS = [
//   "Electricity Bill",
//   "Water Bill",
//   "Repairs and Maintenance",
//   "Security Services",
//   "Cleaning Services",
//   "Property Tax",
//   "Insurance",
//   "Landscaping",
//   "Pest Control",
//   "Internet Service",
// ] as const;

// const TRANSACTION_METHODS: TransactionMethod[] = [
//   "CASH",
//   "MOBILE_MONEY",
//   "BANK_TRANSFER",
//   "ONLINE",
//   "CHEQUE",
// ];

// function randomElement<T>(arr: readonly T[]): T {
//   return arr[Math.floor(Math.random() * arr.length)] as T;
// }

// function randomBetween(min: number, max: number): number {
//   return Math.floor(Math.random() * (max - min + 1)) + min;
// }

// function randomPhoneNumber(): string {
//   return `+254${randomBetween(700000000, 799999999)}`;
// }

// function randomEmail(name: string): string {
//   const cleanName = name.toLowerCase().replace(/\s+/g, ".");
//   const domains = ["gmail.com", "yahoo.com", "outlook.com", "example.com"];
//   return `${cleanName}@${randomElement(domains)}`;
// }

// export const seedDatabase = actionClient
//   .use(
//     authorize({
//       property: ["write"],
//       expense: ["write"],
//     })
//   )
//   .inputSchema(seedSchema)
//   .action(async ({ parsedInput, ctx }) => {
//     if (!ctx.permitted || !ctx.organization?.organizationId) {
//       after(async () => {
//         await logActivity({
//           action: "Tried to seed database without permission",
//           status: "UNAUTHORIZED",
//           entityType: "Seed",
//           metadata: ctx,
//           organizationId: ctx.organization?.organizationId || null,
//           userId: ctx.organization?.userId || null,
//         });
//       });
//       return {
//         success: false,
//         message: "You are not authorized to perform this action",
//         logged: true,
//       } as const;
//     }

//     try {
//       const {
//         propertiesCount,
//         unitsPerProperty,
//         tenantPercentage,
//         paymentsPerTenant,
//         expensesCount,
//         discountPercentage,
//       } = parsedInput;

//       const organizationId = ctx.organization.organizationId;
//       const userId = ctx.organization.userId;

//       const result = await prisma.$transaction(
//         async (tx) => {
//         const createdProperties = [];
//         const createdUnits = [];
//         const createdTenants = [];
//         const createdTenancies = [];
//         const createdPayments = [];
//         const createdExpenses = [];
//         const createdDiscounts = [];
//         const createdRents = [];

//         // 1. Create Properties
//         for (let i = 0; i < propertiesCount; i++) {
//           const propertyName = `${randomElement(
//             PROPERTY_TYPES
//           )} ${String.fromCharCode(65 + i)}`;
//           const location = randomElement(LOCATION_POOL);

//           const property = await tx.property.create({
//             data: {
//               name: propertyName,
//               location,
//               organizationId,
//             },
//           });
//           createdProperties.push(property);

//           // 2. Create Units for each property
//           for (let j = 0; j < unitsPerProperty; j++) {
//             const unitName = `${randomElement(UNIT_PREFIXES)} ${j + 1}`;
//             const rentAmount = randomBetween(5000, 50000);

//             const unit = await tx.unit.create({
//               data: {
//                 name: unitName,
//                 propertyId: property.id,
//               },
//             });
//             createdUnits.push(unit);

//             // 3. Create Rent History for the unit
//             const rent = await tx.rent.create({
//               data: {
//                 unitId: unit.id,
//                 amount: rentAmount,
//                 validFrom: startOfMonth(subMonths(new Date(), 6)),
//                 validUntil: null,
//               },
//             });
//             createdRents.push(rent);

//             // 4. Create Tenants based on percentage
//             const shouldCreateTenant = Math.random() * 100 < tenantPercentage;
//             if (shouldCreateTenant) {
//               const phone: string = randomPhoneNumber();

//               const currentTenantCount: number = createdTenants.length;
//               const tenantNum: number = currentTenantCount + 1;
//               const tenantNameValue: string = `Tenant ${tenantNum}`;
//               const email: string = randomEmail(tenantNameValue);

//               const createdTenant = await tx.tenant.create({
//                 data: {
//                   name: tenantNameValue,
//                   phone,
//                   email,
//                 },
//               });
//               createdTenants.push(createdTenant);

//               // 5. Create Tenancy
//               const assignedAt = subMonths(new Date(), randomBetween(1, 6));
//               const tenancy = await tx.tenancy.create({
//                 data: {
//                   tenantId: createdTenant.id,
//                   unitId: unit.id,
//                   assignedAt,
//                   removedAt: null,
//                 },
//               });
//               createdTenancies.push(tenancy);

//               // 6. Create Payments for the tenant
//               for (let k = 0; k < paymentsPerTenant; k++) {
//                 const paymentAmount = rentAmount + randomBetween(-5000, 5000);
//                 const paidAt = addDays(assignedAt, randomBetween(1, 150));
//                 const method = randomElement(TRANSACTION_METHODS);

//                 const payment = await tx.transaction.create({
//                   data: {
//                     amount: paymentAmount,
//                     paidAt,
//                     method,
//                     type: TransactionType.REAL,
//                     description: `Rent payment for ${unit.name}`,
//                     reference: `REF-${Date.now()}-${k}`,
//                     tenancyId: tenancy.id,
//                   },
//                 });
//                 createdPayments.push(payment);
//               }

//               // 7. Create Discounts based on percentage
//               const shouldCreateDiscount =
//                 Math.random() * 100 < discountPercentage;
//               if (shouldCreateDiscount) {
//                 const discountAmount = randomBetween(500, 5000);
//                 const method = randomElement(TRANSACTION_METHODS);

//                 const discount = await tx.transaction.create({
//                   data: {
//                     amount: -discountAmount,
//                     paidAt: addDays(assignedAt, randomBetween(1, 150)),
//                     method,
//                     type: TransactionType.VIRTUAL,
//                     description: `Discount for ${createdTenant.name}`,
//                     reference: `DISC-${Date.now()}`,
//                     tenancyId: tenancy.id,
//                   },
//                 });
//                 createdDiscounts.push(discount);
//               }
//             }
//           }
//         }

//         // 8. Create Expenses
//         for (let i = 0; i < expensesCount; i++) {
//           const amount = randomBetween(1000, 20000);
//           const description = randomElement(EXPENSE_DESCRIPTIONS);
//           const date = subMonths(new Date(), randomBetween(0, 6));

//           // Randomly assign to properties or units
//           const affectProperties = Math.random() > 0.5;
//           const affectedPropertyIds = affectProperties
//             ? [randomElement(createdProperties).id]
//             : [];
//           const affectedUnitIds = !affectProperties
//             ? [randomElement(createdUnits).id]
//             : [];

//           const expense = await tx.expense.create({
//             data: {
//               amount,
//               description,
//               date,
//               addedById: userId,
//               organizationId,
//               affectedProperties: {
//                 connect: affectedPropertyIds.map((id) => ({ id })),
//               },
//               affectedUnits: {
//                 connect: affectedUnitIds.map((id) => ({ id })),
//               },
//             },
//           });
//           createdExpenses.push(expense);
//         }

//         return {
//           properties: createdProperties.length,
//           units: createdUnits.length,
//           tenants: createdTenants.length,
//           tenancies: createdTenancies.length,
//           payments: createdPayments.length,
//           expenses: createdExpenses.length,
//           discounts: createdDiscounts.length,
//           rents: createdRents.length,
//         };
//       },
//       {
//         maxWait: 30000, // 30 seconds max wait
//         timeout: 60000, // 60 seconds timeout
//       }
//       );

//       after(async () => {
//         await logActivity({
//           action: `Successfully seeded database: ${result.properties} properties, ${result.units} units, ${result.tenants} tenants, ${result.payments} payments, ${result.expenses} expenses, ${result.discounts} discounts, ${result.rents} rents`,
//           status: "SUCCEEDED",
//           entityType: "Seed",
//           metadata: result,
//           organizationId: ctx.organization?.organizationId || null,
//           userId: ctx.organization?.userId || null,
//         });
//       });

//       return {
//         success: true,
//         message: "Database seeded successfully",
//         payload: result,
//         logged: true,
//         pagination: false,
//       } as const;
//     } catch (error) {
//       console.error("Error seeding database:", error);
//       after(async () => {
//         await logActivity({
//           action: "Failed to seed database",
//           status: "FAILED",
//           entityType: "Seed",
//           metadata: {
//             error: error instanceof Error ? error.message : String(error),
//             input: parsedInput,
//           },
//           organizationId: ctx.organization?.organizationId || null,
//           userId: ctx.organization?.userId || null,
//         });
//       });
//       return {
//         success: false,
//         message: `Failed to seed database: ${
//           error instanceof Error ? error.message : "Unknown error"
//         }`,
//         logged: true,
//       } as const;
//     }
//   });

// export default seedDatabase;
