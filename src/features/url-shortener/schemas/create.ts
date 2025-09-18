import { z } from "zod";

export const createShortenedURLSchema = z.object({
  url: z.url(),
});

export type CreateShortenedURLInput = z.infer<typeof createShortenedURLSchema>;
