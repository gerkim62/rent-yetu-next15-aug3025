import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { UpdateHistoricalAmountSchema } from "../schemas/rent";
import { prisma } from "@/lib/prisma";
import { after } from "next/server";
import { logActivity } from "@/features/shared/helpers/logging";
import { purgeCache } from "@/services/caching/utils";

export const updateHistoricalAmount = actionClient
  .use(
    authorize({
      property: ["write"],
    })
  )
  .inputSchema(UpdateHistoricalAmountSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to update historical rent without permission",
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

    const { rentId, amount } = parsedInput;

    const rent = await prisma.rent.findUnique({
      where: { id: rentId },
      include: {
        unit: { select: { property: { select: { organizationId: true } } } },
      },
    });

    if (!rent) {
      return {
        success: false as const,
        message: "Rent not found",
        logged: false,
      };
    }

    // Verify organization access
    if (rent.unit.property.organizationId !== ctx.organization.organizationId) {
      return {
        success: false as const,
        message: "Unauthorized access to rent record",
        logged: false,
      };
    }

    if (rent.validFrom > new Date()) {
      return {
        success: false as const,
        message: "Cannot edit future rent amount. Cancel & recreate instead.",
        logged: false,
      };
    }

    const updated = await prisma.rent.update({
      where: { id: rentId },
      data: { amount },
    });

    after(async () => {
      await logActivity({
        action: "Updated historical rent amount",
        status: "SUCCEEDED",
        entityType: "Rent",
        metadata: { rentId, oldAmount: rent.amount, newAmount: amount },
        organizationId: ctx.organization!.organizationId,
        userId: ctx.organization!.userId,
      });
      purgeCache({ model: "Rent", orgId: ctx.organization!.organizationId });
    });

    return {
      success: true as const,
      message: "Historical amount updated",
      payload: { id: updated.id, amount: updated.amount },
      pagination: false as const,
      logged: true,
    };
  });
