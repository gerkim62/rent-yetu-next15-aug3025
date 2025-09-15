import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { ListRentHistorySchema } from "../schemas/rent";
import { prisma } from "@/lib/prisma";
import { after } from "next/server";
import { logActivity } from "@/features/shared/helpers/logging";

export const listRentHistory = actionClient
  .use(
    authorize({
      property: ["read"],
    })
  )
  .inputSchema(ListRentHistorySchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to access rent history without permission",
          status: "UNAUTHORIZED",
          entityType: "Rent",
          metadata: parsedInput,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false as const,
        message: "Unauthorized access",
        logged: true,
      };
    }

    const { propertyId, unitIds, page = 1, pageSize = 20 } = parsedInput;

    const where = {
      unit: {
        propertyId,
        property: { organizationId: ctx.organization.organizationId },
        ...(unitIds && unitIds.length ? { id: { in: unitIds } } : {}),
      },
    } as any; // Cast: prisma client types may be outdated until generate runs

    const [items, total] = await Promise.all([
      prisma.rent.findMany({
        where,
        include: {
          unit: { select: { id: true, name: true, propertyId: true } },
        } as any,
        orderBy: { validFrom: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.rent.count({ where }),
    ]);

    return {
      success: true as const,
      message: "Rent history loaded",
      payload: {
        items,
      },
      pagination: {
        page,
        limit: pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
        hasNext: page * pageSize < total,
        hasPrev: page > 1,
      },
      logged: false,
    };
  });
