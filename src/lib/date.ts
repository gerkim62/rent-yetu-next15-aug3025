import { startOfMonth } from "date-fns";
import { toZonedTime } from "date-fns-tz";

function isFirstOfMonthInZone(date: Date, tz: string): boolean {
  const zoned = toZonedTime(date, tz);
  return zoned.getDate() === 1;
}

function zonedStartOfMonth(date: Date, tz: string): Date {
  const normalStartOfMonth = startOfMonth(date);
  return toZonedTime(normalStartOfMonth, tz);
}

export { isFirstOfMonthInZone, zonedStartOfMonth };
