import * as z from "zod";
import { Tenant, SmsTemplate } from '@prisma/client';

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


export const formSchema = z.discriminatedUnion("recipientMode", [
  z.object({
    recipientMode: z.literal("single"),
    selectedTenantId: z.number(),
    templateId: z.number().optional(),
    message: z
      .string()
      .min(1, "Message cannot be empty")
      .max(1000, "Message is too long"),
  }),
  z.object({
    recipientMode: z.literal("multiple"),
    selectionType: z.enum(["filter", "manual"]),
    property: z.number().optional(),
    daysJoined: z.number().optional(),
    selectedTenantIds: z.array(z.number()).optional(),
    templateId: z.number().optional(),
    message: z
      .string()
      .min(1, "Message cannot be empty")
      .max(1000, "Message is too long"),
  }).refine(
    (data) => {
      if (data.selectionType === "manual") {
        return data.selectedTenantIds && data.selectedTenantIds.length > 0;
      }
      return true;
    },
    {
      message: "Please select at least one tenant",
      path: ["selectedTenantIds"],
    }
  ),
]);

export type FormData = z.infer<typeof formSchema>;
