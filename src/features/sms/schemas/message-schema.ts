import { z } from "zod";

// --- Arrears Filter ---
const arrearsFilterSchema = z.union([
  z.object({ op: z.literal("any") }),
  z.object({
    op: z.enum(["gt", "lt", "eq"]),
    amount: z.number(),
  }),
]);
// --- Recipients Config ---
const recipientsSchema = z.union([
  // List of recipient IDs
  z.object({
    type: z.literal("list"),
    recipients: z.array(z.number()),
  }),

  // Filter-based selection
  z.object({
    type: z.literal("filters"),
    filters: z.object({
      propertyId: z.number().or(z.literal("all")),
      arrearsFilter: arrearsFilterSchema,
      daysJoined: z.string().optional(),
    }),
  }),
]);

// --- Full Message Schema ---
export const messageInputSchema = z.object({
  recipients: recipientsSchema,
  template: z.string().min(1, "Message content is required"),
});

// --- Type Inference ---
export type MessageInput = z.input<typeof messageInputSchema>;
export type RecipientsInput = MessageInput["recipients"];
