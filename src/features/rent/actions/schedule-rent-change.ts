import actionClient from '@/lib/safe-action';
import { authorize } from '@/lib/safe-action/middlewares';
import { ScheduleRentChangeSchema } from '../schemas/rent';
import { prisma } from '@/lib/prisma';
import { after } from 'next/server';
import { logActivity } from '@/features/shared/helpers/logging';
import { purgeCache } from '@/services/caching/utils';

export const scheduleRentChange = actionClient
  .use(
    authorize({
      property: ["write"],
    })
  )
  .inputSchema(ScheduleRentChangeSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to schedule rent change without permission",
          status: "UNAUTHORIZED",
          entityType: "Rent",
          metadata: parsedInput,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false as const,
        message: 'Unauthorized access',
        logged: true,
      };
    }

    const { propertyId, unitIds, amount, effectiveDate, closePrevious = true } = parsedInput;

    const units = await prisma.unit.findMany({
      where: {
        propertyId,
        property: { organizationId: ctx.organization.organizationId },
        ...(unitIds && unitIds.length ? { id: { in: unitIds } } : {})
      },
      select: { id: true }
    });

    if (!units.length) {
      return { success: false as const, message: 'No units found', logged: false };
    }

    const now = new Date();
    if (effectiveDate.getTime() <= now.getTime()) {
      return { success: false as const, message: 'Effective date must be in the future', logged: false };
    }

    // Batch create entries, optionally closing previous
    const result = await prisma.$transaction(async (tx) => {
      if (closePrevious) {
        for (const u of units) {
          await tx.rent.updateMany({
            where: { unitId: u.id, validFrom: { lt: effectiveDate }, OR: [ { validUntil: null }, { validUntil: { gt: effectiveDate } } ] },
            data: { validUntil: effectiveDate }
          });
        }
      }

      const created = await tx.rent.createMany({
        data: units.map(u => ({ unitId: u.id, amount, validFrom: effectiveDate })),
      });

      return created;
    });

    after(async () => {
      await logActivity({
        action: "Scheduled rent change",
        status: "SUCCEEDED",
        entityType: "Rent",
        metadata: { ...parsedInput, unitsAffected: result.count },
        organizationId: ctx.organization!.organizationId,
        userId: ctx.organization!.userId,
      });
      purgeCache({ model: "Rent", orgId: ctx.organization!.organizationId });
    });

    return {
      success: true as const,
      message: `Scheduled rent change for ${result.count} units`,
      payload: { count: result.count, effectiveDate, amount },
      pagination: false as const,
      logged: true,
    };
  });
