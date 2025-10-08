import { startOfDay } from "date-fns";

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
      { validFrom: { lte: startOfDay(end) } },
      {
        OR: [{ validUntil: null }, { validUntil: { gte: startOfDay(start) } }],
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
          gte: startOfDay(validFrom),
        },
      },
      {
        // Has end date and it extends on or after our start date
        validUntil: {
          not: null,
          gte: startOfDay(validFrom),
        },
      },
    ],
  };
}

export function getActiveTenancyWhereClause(date: Date = new Date()) {
  return {
    assignedAt: { lte: startOfDay(date) },
    OR: [{ removedAt: null }, { removedAt: { gte: startOfDay(date) } }],
  };
}