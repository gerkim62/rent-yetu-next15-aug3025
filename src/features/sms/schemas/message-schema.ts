import { z } from "zod";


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
      daysJoined: z.number().optional().default(0),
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