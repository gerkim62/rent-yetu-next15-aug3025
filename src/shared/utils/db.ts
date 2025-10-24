import { zonedStartOfDay } from "@/lib/zoned-date-helpers";
import { LOCAL_TIMEZONE } from "@/shared/constants/date";

/**
 * Returns a where clause to find rent entries that are active during a stay period.
 * A rent is considered active if it overlaps with the [stayStart, stayEnd] range.
 *
 * @param start - Start date of the stay period
 * @param end - End date of the stay period
 * @returns Prisma where clause for finding overlapping rent entries
 */
export function getActiveRentWhereClause(
  start: Date = new Date(),
  end: Date = new Date()
) {
  return {
    AND: [
      { validFrom: { lte: zonedStartOfDay(end, LOCAL_TIMEZONE) } },
      {
        OR: [
          { validUntil: null },
          { validUntil: { gte: zonedStartOfDay(start, LOCAL_TIMEZONE) } },
        ],
      },
    ],
  };
}

/**
 * Returns a where clause to find rent entries that conflict with a new rent starting on validFrom.
 * A conflict exists if an existing rent is active on the validFrom date.
 *
 * @param validFrom - The start date of the new rent entry to check
 * @returns Prisma where clause for finding conflicting rent entries
 */
export function getConflictingRentWhereClause(validFrom: Date) {
  return {
    OR: [
      {
        // No end date (still active) and starts on or after our start date
        validUntil: null,
        validFrom: {
          gte: zonedStartOfDay(validFrom, LOCAL_TIMEZONE),
        },
      },
      {
        // Has end date and it extends on or after our start date
        validUntil: {
          not: null,
          gte: zonedStartOfDay(validFrom, LOCAL_TIMEZONE),
        },
      },
    ],
  };
}

export function getActiveTenancyWhereClause(date: Date = new Date()) {
  return {
    assignedAt: { lte: zonedStartOfDay(date, LOCAL_TIMEZONE) },
    OR: [
      { removedAt: null },
      { removedAt: { gte: zonedStartOfDay(date, LOCAL_TIMEZONE) } },
    ],
  };
}

export function getRemovedTenancyWhereClause(date: Date = new Date()) {
  return {
    removedAt: { lt: zonedStartOfDay(date, LOCAL_TIMEZONE), not: null },
  };
}

export function getActiveSubscriptionWhereClause(date: Date = new Date()) {
  return {
    OR: [
      { endDate: null },
      { endDate: { gte: zonedStartOfDay(date, LOCAL_TIMEZONE) } },
    ],
  };
}

export function getActiveCustomPriceWhereClause(date: Date = new Date()) {
  return {
    activeSince: { lte: zonedStartOfDay(date, LOCAL_TIMEZONE) },
    OR: [
      { activeUntil: null },
      { activeUntil: { gte: zonedStartOfDay(date, LOCAL_TIMEZONE) } },
    ],
  };
}