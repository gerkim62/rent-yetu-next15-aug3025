import { PhoneNumberSchema } from "@/lib/zod";
import { z } from "zod";

const cleanString = (str: string) =>
  str.replaceAll(/^\s*(?:-|--|_|—|–)*\s*$/g, "").trim();

// Kenyan phone number validator
const kenyanPhoneSchema = PhoneNumberSchema;

// CSV row schema (all fields as raw strings from CSV)
const csvRowSchema = z
  .object({
    unit_name: z
      .string()
      
      .min(1, "Unit name is required and cannot be empty")
      .transform(cleanString),
    rent_amount: z
      .string()
      .min(1, "Rent amount is required")
      .transform(cleanString)
      .refine(
        (val) => !isNaN(Number(val)),
        "Rent amount must be a valid number"
      )
      .transform((val) => Number(val))
      .refine((val) => val > 0, "Rent amount must be greater than 0"),

    // Optional tenant fields
    tenant_name: z.string().transform(cleanString).optional(),
    tenant_email: z.string().transform(cleanString).optional(),
    tenant_phone: z.string().transform(cleanString).optional(),
    tenant_balance: z.string().transform(cleanString).optional(),
  })
  .superRefine((data, ctx) => {
    // Check if ANY tenant field is provided (non-empty after trim)
    const hasName = data.tenant_name && data.tenant_name.length > 0;
    const hasEmail = data.tenant_email && data.tenant_email.length > 0;
    const hasPhone = data.tenant_phone && data.tenant_phone.length > 0;
    const hasBalance = data.tenant_balance && data.tenant_balance.length > 0;

    const hasSomeTenantData = hasName || hasEmail || hasPhone || hasBalance;

    if (!hasSomeTenantData) {
      // No tenant data provided at all - this is valid
      return;
    }

    // Some tenant data provided - ALL required fields must be present
    if (!hasName) {
      ctx.addIssue({
        code: "custom",
        path: ["tenant_name"],
        message: "Tenant name is required when providing tenant details",
      });
    }

    if (!hasPhone) {
      ctx.addIssue({
        code: "custom",
        path: ["tenant_phone"],
        message: "Tenant phone is required when providing tenant details",
      });
    }

    if (!hasBalance) {
      ctx.addIssue({
        code: "custom",
        path: ["tenant_balance"],
        message: "Tenant balance is required when providing tenant details",
      });
    }

    // Validate email if provided
    if (hasEmail) {
      const emailResult = z.email().safeParse(data.tenant_email);
      if (!emailResult.success) {
        ctx.addIssue({
          code: "custom",
          path: ["tenant_email"],
          message: "Invalid email address",
        });
      }
    }

    // Validate phone if provided
    if (hasPhone) {
      const phoneResult = kenyanPhoneSchema.safeParse(data.tenant_phone);
      if (!phoneResult.success) {
        ctx.addIssue({
          code: "custom",
          path: ["tenant_phone"],
          message:
            phoneResult.error.issues[0]?.message || "Invalid phone number",
        });
      }
    }

    // Validate balance if provided
    if (hasBalance) {
      const balanceNum = Number(data.tenant_balance);
      if (isNaN(balanceNum)) {
        ctx.addIssue({
          code: "custom",
          path: ["tenant_balance"],
          message: "Tenant balance must be a valid number",
        });
      }
    }
  });

// Transform to final structure
const unitWithTenantSchema = csvRowSchema.transform((data) => {
  const {
    unit_name,
    rent_amount,
    tenant_name,
    tenant_email,
    tenant_phone,
    tenant_balance,
  } = data;

  // Check if ANY tenant field is provided (non-empty after trim)
  const hasName = tenant_name && tenant_name.length > 0;
  const hasEmail = tenant_email && tenant_email.length > 0;
  const hasPhone = tenant_phone && tenant_phone.length > 0;
  const hasBalance = tenant_balance && tenant_balance.length > 0;

  const hasSomeTenantData = hasName || hasEmail || hasPhone || hasBalance;

  if (!hasSomeTenantData) {
    // No tenant data provided at all - this is valid
    return {
      unit_name,
      rent_amount,
      tenant: undefined,
    };
  }

  // At this point, superRefine has already validated all required fields are present
  // and valid, so we can safely transform
  const validatedEmail = hasEmail ? tenant_email : null;
  const validatedPhone = PhoneNumberSchema.parse(tenant_phone);
  const validatedBalance = Number(tenant_balance);
  const validatedName = z.string().min(1).parse(tenant_name);

  return {
    unit_name,
    rent_amount,
    tenant: {
      name: validatedName,
      email: validatedEmail,
      phone: validatedPhone,
      balance: validatedBalance,
    },
  };
});

// Export schemas
export { csvRowSchema, unitWithTenantSchema };

// Type exports
export type CSVRow = z.input<typeof csvRowSchema>;
export type UnitWithTenant = z.output<typeof unitWithTenantSchema>;
