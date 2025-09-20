import { z } from "zod";

export const workspaceSchema = z.object({
  name: z
    .string()
    .min(1, "Workspace name is required")
    .max(50, "Workspace name must be less than 50 characters"),
  slug: z
    .string()
    .min(1, "Required")
    .min(2, "Must be at least 2 characters")
    .max(30, "Must be less than 30 characters")
    .regex(
      /^[a-z0-9-]+$/,
      "Can only contain lowercase letters, numbers, and hyphens"
    )
    .optional(),
});

export type WorkspaceInput = z.infer<typeof workspaceSchema>;
