import * as z from "zod";
import { Tenant, SmsTemplate } from '@prisma/client';
import { buildContentSchema } from "@/features/sms/schemas/template-schema";

type TenantWithPropertyAndUnit = Pick<
  Tenant,
  "id" | "name" | "email" | "phone"
> & {
  property: {
    id: number;
    name: string;
  };
  unit: {
    id: number;
    name: string;
  };
};

export type { TenantWithPropertyAndUnit, SmsTemplate as Template };

export const formSchema = z
  .object({
    recipientMode: z.enum(["single", "multiple"]),
    selectedTenantId: z.number().optional(),
    selectionType: z.enum(["filter", "manual"]).optional(),
    property: z.number().optional(),
    daysJoined: z.number().optional(),
    selectedTenantIds: z.array(z.number()).optional(),
    templateId: z.number().optional(),
    message: buildContentSchema("general"),
  })
  .refine(
    (data) => {
      if (data.recipientMode === "single") {
        return data.selectedTenantId !== undefined;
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
