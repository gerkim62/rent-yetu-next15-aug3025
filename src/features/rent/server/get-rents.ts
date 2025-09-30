import actionClient from "@/lib/safe-action";
import "server-only";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import { createPaginationMeta } from "@/shared/utils/pagination";
import z from "zod";

const Schema = z
  .object({
    page: z.number().int().min(1, "Page must be at least 1").catch(1),
    limit: z
      .number()
      .int()
      .min(1, "Limit must be at least 1")
      .max(100, "Limit cannot exceed 100")
      .catch(10),
    property: z.string(),
  })
  .transform((data) => ({
    ...data,
    offset: (data.page - 1) * data.limit,
  }));

export const getRents = actionClient
  .inputSchema(Schema)
  .use(
    authorize({
      property: ["read"],
    })
  )
  .action(async ({ parsedInput: { page, limit, offset, property }, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to access rents without permission",
          status: "UNAUTHORIZED",
          entityType: "Rent",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false as const,
        message: "You do not have permission to view rents.",
        logged: true as const,
      };
    }

    try {
      const where =
        property !== "all"
          ? {
              unit: {
                property: {
                  id: Number(property),
                  organizationId: ctx.organization.organizationId,
                },
              },
            }
          : {
              unit: {
                property: { organizationId: ctx.organization.organizationId },
              },
            };

      const [rents, count] = await Promise.all([
        prisma.rent.findMany({
          where: { ...where, validUntil: null },
          include: { unit: { include: { property: true } } },
          take: limit,
          skip: offset,
          orderBy: { createdAt: "desc" },
        }),
        prisma.rent.count({ where: { ...where, validUntil: null } }),
      ]);

      return {
        success: true as const,
        message: "Rents fetched successfully",
        logged: false as const,
        payload: rents,
        pagination: createPaginationMeta({ page, limit, total: count }),
      };
    } catch (error) {
      console.error("Error fetching rents:", error);
      after(async () => {
        await logActivity({
          action: "Unable to retrieve rents due to a system error",
          status: "FAILED",
          entityType: "Rent",
          metadata: {
            ...ctx,
            error: JSON.stringify(error),
          },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false as const,
        message: "Failed to fetch rents",
        logged: true as const,
      };
    }
  });

export default getRents;
