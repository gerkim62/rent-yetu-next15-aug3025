import { toZonedTime } from "date-fns-tz";

function isFirstOfMonthInZone(date: Date, tz: string): boolean {
  const zoned = toZonedTime(date, tz);
  return zoned.getDate() === 1;
}


export { isFirstOfMonthInZone};
