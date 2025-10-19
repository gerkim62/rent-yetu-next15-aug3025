import {
  endOfDay,
  endOfMonth,
  endOfWeek,
  EndOfWeekOptions,
  endOfYear,
  startOfDay,
  startOfMonth,
} from "date-fns";
import { fromZonedTime, toZonedTime } from "date-fns-tz";

export function isFirstOfMonthInZone(date: Date, tz: string): boolean {
  const zoned = toZonedTime(date, tz);
  return zoned.getDate() === 1;
}
type DateType = Date | number | string;

// ✅ Fully type-safe generic helper — no `any`, no manual generics needed
function calcZonedDate<
  T extends (date: Date, options?: O) => Date,
  O = Parameters<T>[1]
>(
  date: DateType,
  tz: string,
  fn: T,
  options?: O
): Date {
  const inputZoned = toZonedTime(date, tz);
  const fnZoned = fn(inputZoned, options);
  return fromZonedTime(fnZoned, tz);
}

// ✅ All below now infer perfectly, zero TypeScript complaints
export function zonedEndOfDay(date: DateType, tz: string) {
  return calcZonedDate(date, tz, endOfDay);
}

export function zonedEndOfWeek(
  date: DateType,
  tz: string,
  options?: EndOfWeekOptions
) {
  return calcZonedDate(date, tz, endOfWeek, options);
}

export function zonedEndOfMonth(date: DateType, tz: string) {
  return calcZonedDate(date, tz, endOfMonth);
}

export function zonedEndOfYear(date: DateType, tz: string) {
  return calcZonedDate(date, tz, endOfYear);
}

export function zonedStartOfMonth(date: DateType, tz: string) {
  return calcZonedDate(date, tz, startOfMonth);
}

export function zonedStartOfDay(date: DateType, tz: string) {
  return calcZonedDate(date, tz, startOfDay);
}
