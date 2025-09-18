import { prisma } from "@/lib/prisma";
import { enrollToCaching } from "@/services/caching/utils";
import { Rent } from "@prisma/client";
import {
  startOfMonth,
  isBefore,
  isAfter,
  differenceInMonths,
  differenceInCalendarDays,
  endOfMonth,
  addMonths,
  max,
  min,
} from "date-fns";
import { cache } from "react";


export const getAccountBalance = cache(async ({
  tenancyId,
  wholeMonthBilling = true,
}: {
  tenancyId: number;
  wholeMonthBilling?: boolean;
}): Promise<{
  balance: number;
  totalPaid: number;
  totalDue: number;
  activeRent: Rent | null;
}> => {
  console.time("getAccountBalanceForTenancy" + tenancyId);
  const tenancy = await prisma.tenancy.findUnique({
    where: { id: tenancyId },
    select: {
      unitId: true,
      assignedAt: true,
      removedAt: true,
      unit: {
        select: {
          property: {
            select: {
              organizationId: true,
            },
          },
        },
      },
    },
  });
  if (!tenancy) throw new Error("Tenancy not found");

  const { unitId, assignedAt, removedAt } = tenancy;

  // tenancy period
  const stayStart = new Date(assignedAt);
  const stayEnd = removedAt ? new Date(removedAt) : new Date();

  // 1. Total paid
  const agg = await prisma.transaction.aggregate({
    where: { tenancyId },
    _sum: { amount: true },
  });
  const totalPaid = agg._sum.amount ? Number(agg._sum.amount) : 0;

  // 2. Only rents that overlap the tenancy period
  const rents = await prisma.rent.findMany({
    where: {
      unitId,
      validFrom: { lte: stayEnd }, // started before stay ended, and
      OR: [
        { validUntil: null }, // still active, or
        { validUntil: { gte: stayStart } }, // ended after stay started
      ],
    },
    orderBy: { validFrom: "asc" },
  });


  const activeRent =
    rents.find((r) => !r.validUntil || isAfter(r.validUntil, new Date())) ||
    null;

  // 3. Compute overlap × rent amount
  let totalDue = 0;

  for (const rent of rents) {
    const rentStart = rent.validFrom;
    const rentEnd = rent.validUntil ? rent.validUntil : stayEnd;

    const overlapStart = isAfter(rentStart, stayStart) ? rentStart : stayStart;
    const overlapEnd = isBefore(rentEnd, stayEnd) ? rentEnd : stayEnd;

    if (!isAfter(overlapStart, overlapEnd)) {
      if (wholeMonthBilling) {
        // Snap to months
        const mStart = startOfMonth(overlapStart);
        const mEnd = startOfMonth(overlapEnd);
        const months = differenceInMonths(mEnd, mStart) + 1;
        totalDue += months * Number(rent.amount);
      } else {
        // Daily pro-rata across calendar months: each month's portion uses that month's day count
        let cursor = overlapStart;
        const finalEnd = overlapEnd;
        while (!isAfter(cursor, finalEnd)) {
          const monthStart = startOfMonth(cursor);
          const monthEnd = endOfMonth(cursor);

          // Portion of overlap inside this month
          const segmentStart = max([cursor, overlapStart]);
          const segmentEnd = min([finalEnd, monthEnd]);

          if (!isAfter(segmentStart, segmentEnd)) {
            const daysInSegment =
              differenceInCalendarDays(segmentEnd, segmentStart) + 1;
            const daysInMonth =
              differenceInCalendarDays(monthEnd, monthStart) + 1;
            const monthlyRate = Number(rent.amount);
            totalDue += (monthlyRate * daysInSegment) / daysInMonth;
          }

          // move to next month
          cursor = addMonths(monthStart, 1);
        }
      }
    }
  }

  enrollToCaching({
    model: "Tenancy",
    orgId: tenancy.unit.property.organizationId,
    id: tenancyId,
  });

  enrollToCaching({
    model: "Rent",
    orgId: tenancy.unit.property.organizationId,
  });

  console.timeEnd("getAccountBalanceForTenancy" + tenancyId);

  return {
    balance: totalPaid - totalDue,
    totalPaid,
    totalDue,
    activeRent,
  };
});
