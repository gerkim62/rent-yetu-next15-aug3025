"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import z from "zod";

const searchUnits = actionClient
  .use(authorize({ unit: ["read"] }))
  .inputSchema(
    z.object({
      query: z.string({
        message: "Invalid search term",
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
        property: {
          organizationId,
        },
        name: { contains: query, mode: "insensitive" },
      },
      select: {
        id: true,
        name: true,
        property: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      take: 20,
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
