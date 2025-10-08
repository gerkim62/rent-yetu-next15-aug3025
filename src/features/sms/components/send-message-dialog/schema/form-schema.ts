import * as z from "zod";

// Tenant data type
export interface Tenant {
  id: string;
  name: string;
  unit: string;
  property: string;
  phone: string;
}

// Template data type
export interface Template {
  id: number;
  name: string;
  content: string;
}

export const formSchema = z
  .object({
    recipientMode: z.enum(["single", "multiple"]),
    selectedTenantId: z.string().optional(),
    selectionType: z.enum(["filter", "manual"]).optional(),
    property: z.string().optional(),
    arrearsOp: z.string().optional(),
    arrearsAmount: z.string().optional(),
    daysJoined: z.string().optional(),
    selectedTenantIds: z.array(z.string()).optional(),
    templateId: z.string().optional(),
    message: z
      .string()
      .min(1, "Message cannot be empty")
      .max(1000, "Message is too long"),
  })
  .refine(
    (data) => {
      if (data.recipientMode === "single") {
        return data.selectedTenantId && data.selectedTenantId.trim() !== "";
      }
      return true;
    },
    {
      message: "Please select a tenant",
      path: ["selectedTenantId"],
    }
  )
  .refine(
    (data) => {
      if (data.arrearsOp && data.arrearsOp !== 'any') {
        return data.arrearsAmount && data.arrearsAmount.trim() !== "";
      }
      return true;
    },
    {
      message: "Arrears amount is required when comparator is selected",
      path: ["arrearsAmount"],
    }
  )
  .refine(
    (data) => {
      if (
        data.recipientMode === "multiple" &&
        data.selectionType === "manual"
      ) {
        return data.selectedTenantIds && data.selectedTenantIds.length > 0;
      }
      return true;
    },
    {
      message: "Please select at least one tenant",
      path: ["selectedTenantIds"],
    }
  );

export type FormData = z.infer<typeof formSchema>;
