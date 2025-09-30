import { prisma } from "@/lib/prisma";
import { enrollToCaching } from "@/services/caching/utils";
import { getActiveRentWhereClause } from "@/shared/utils/db";
import { Rent } from "@prisma/client";
import {
  addMonths,
  differenceInCalendarDays,
  differenceInMonths,
  endOfMonth,
  isAfter,
  isBefore,
  max,
  min,
  startOfMonth,
} from "date-fns";
import { cache } from "react";

export const getAccountBalance = cache(
  async ({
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
    const balances = await getAccountBalances({
      tenancyIds: [tenancyId],
      wholeMonthBilling,
    });
    const balance = balances[tenancyId];
    if (!balance) throw new Error("Balance not found for tenancy");
    return balance;
  }
);

export const getAccountBalances = cache(
  async ({
    tenancyIds,
    wholeMonthBilling = true,
  }: {
    tenancyIds: number[];
    wholeMonthBilling?: boolean;
  }): Promise<
    Record<
      number,
      {
        balance: number;
        totalPaid: number;
        totalDue: number;
        activeRent: Rent | null;
      }
    >
  > => {
    console.time("getAccountBalancesForTenancies" + tenancyIds.join(","));

    // Fetch all tenancies in batch
    const tenancies = await prisma.tenancy.findMany({
      where: { id: { in: tenancyIds } },
      select: {
        id: true,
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

    if (tenancies.length !== tenancyIds.length) {
      throw new Error("Some tenancies not found");
    }

    // Group by org for caching
    const orgIds = [
      ...new Set(tenancies.map((t) => t.unit.property.organizationId)),
    ];

    // Compute balances in parallel
    const balancePromises = tenancies.map(async (tenancy) => {
      const { id: tenancyId, unitId, assignedAt, removedAt } = tenancy;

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
          ...getActiveRentWhereClause(stayStart, stayEnd),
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

        const overlapStart = isAfter(rentStart, stayStart)
          ? rentStart
          : stayStart;
        const overlapEnd = isBefore(rentEnd, stayEnd) ? rentEnd : stayEnd;

        if (!isAfter(overlapStart, overlapEnd)) {
          if (wholeMonthBilling) {
            const mStart = startOfMonth(overlapStart);
            const mEnd = startOfMonth(overlapEnd);
            const months = differenceInMonths(mEnd, mStart) + 1;
            totalDue += months * Number(rent.amount);
          } else {
            let cursor = overlapStart;
            const finalEnd = overlapEnd;
            while (!isAfter(cursor, finalEnd)) {
              const monthStart = startOfMonth(cursor);
              const monthEnd = endOfMonth(cursor);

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

              cursor = addMonths(monthStart, 1);
            }
          }
        }
      }

      return {
        tenancyId,
        balance: totalPaid - totalDue,
        totalPaid,
        totalDue,
        activeRent,
      };
    });

    const results = await Promise.all(balancePromises);

    // Enroll caching
    for (const orgId of orgIds) {
      enrollToCaching({
        model: "Tenancy",
        orgId,
      });
      enrollToCaching({
        model: "Rent",
        orgId,
      });
    }

    console.timeEnd("getAccountBalancesForTenancies" + tenancyIds.join(","));

    // Convert to record
    const balances: Record<
      number,
      {
        balance: number;
        totalPaid: number;
        totalDue: number;
        activeRent: Rent | null;
      }
    > = {};
    for (const res of results) {
      balances[res.tenancyId] = {
        balance: res.balance,
        totalPaid: res.totalPaid,
        totalDue: res.totalDue,
        activeRent: res.activeRent,
      };
    }

    return balances;
  }
);
