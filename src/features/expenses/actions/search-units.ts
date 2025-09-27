"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import z from "zod";

const searchUnits = actionClient
  .use(authorize({ property: ["read"] }))
  .inputSchema(
    z.object({
      query: z.string({
        error: "Invalid search term",
      }),
    })
  )
  .action(async ({ parsedInput, ctx }) => {
    const { query } = parsedInput;
    const organizationId = ctx.organization?.organizationId;

    if (!ctx.permitted || !organizationId) {
      return {
        success: false,
        logged: false,
        message: "You do not have permission to view units.",
        pagination: false,
        payload: [],
      };
    }

    const units = await prisma.unit.findMany({
      where: {
        property: { organizationId },
        name: { contains: query, mode: "insensitive" },
      },
      include: { property: true },
    });

    return {
      success: true,
      logged: false,
      message: "Search completed",
      pagination: false,
      payload: units,
    };
  });

export { searchUnits };