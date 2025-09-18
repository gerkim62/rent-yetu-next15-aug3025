import { actionClient } from "@/lib/safe-action";
import { prisma } from "@/lib/prisma";
import { createShortenedURLSchema } from "../schemas/create";
import { toBase36 } from "@/lib/utils";

export const createShortenedURLAction = actionClient
  .inputSchema(createShortenedURLSchema)
  .action(async ({ parsedInput: { url } }) => {
    const shortenedURL = await prisma.shortenedURL.create({
      data: { url },
    });

    const shortId = toBase36(shortenedURL.id);

    return {
      success: true,
      message: "Shortened URL created successfully",
      payload: { shortId },
      pagination: false,
      logged: false,
    };
  });
