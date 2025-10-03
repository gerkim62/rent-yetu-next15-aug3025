"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import z from "zod";

const searchProperties = actionClient
  .use(authorize({ property: ["read"] }))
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
        message: "You do not have permission to view properties.",
        pagination: false,
        payload: [],
      };
    }

    const properties = await prisma.property.findMany({
      where: {
        organizationId,
        OR: [
          { name: { contains: query, mode: "insensitive" } },
          { location: { contains: query, mode: "insensitive" } },
        ],
      },
      select: {
        id: true,
        name: true,
        location: true,
      },
      take: 20,
    });

    return {
      success: true,
      logged: false,
      message: "Search completed",
      pagination: false,
      payload: properties,
    };
  });

export { searchProperties };
