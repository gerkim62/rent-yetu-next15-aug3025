import actionClient from "@/lib/safe-action";
import "server-only";
import { PaginationInputSchema } from "@/features/shared/schemas/pagination";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { logActivity } from "@/features/shared/helpers/logging";
import { prisma } from "@/lib/prisma";

export const getPayments = actionClient
  .inputSchema(PaginationInputSchema)
  .use(
    authorize({
      property: ["read"],
    })
  )
  .action(async ({ parsedInput: { page, limit }, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to access payments without permission",
          status: "UNAUTHORIZED",
          entityType: "Payment",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "You do not have permission to view payments.",
        logged: true,
      } as const;
    }

    const [payments, total] = await Promise.all([
      prisma.transaction.findMany({
        take: limit,
        skip: (page - 1) * limit,
        orderBy: { paidAt: "desc" },
        where: {
          tenancy: {
            unit: {
              property: { organizationId: ctx.organization.organizationId },
            },
          },
          type: "REAL",
        },
        include: {
          tenancy: {
            select: {
              id: true,
              tenant: {
                select: { id: true, name: true, email: true, phone: true },
              },
              unit: {
                select: {
                  id: true,
                  name: true,
                  rentHistory: {
                    take: 1,
                    orderBy: { createdAt: "desc" },
                    where: {
                      validUntil: null,
                    },
                  },
                  property: {
                    select: { id: true, name: true, location: true },
                  },
                },
              },
            },
          },
        },
      }),
      prisma.transaction.count({
        where: {
          tenancy: {
            unit: {
              property: { organizationId: ctx.organization.organizationId },
            },
          },
        },
      }),
    ]);

    after(() => {
      logActivity({
        action: "Accessed payments",
        status: "SUCCEEDED",
        entityType: "Payment",
        metadata: ctx,
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
    });

    return {
      success: true,
      message: "Payments fetched successfully",
      logged: true,
      payload: payments,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    } as const;
  });

export default getPayments;
