import { ChargeFrequencyType } from "@prisma/client";
import {
  addDays,
  addWeeks,
  addMonths,
  addYears,
  startOfDay,
  isBefore,
  differenceInDays,
  differenceInCalendarWeeks,
  differenceInCalendarMonths,
  differenceInCalendarYears,
  getDay,
  getDate,
  isSameDay,
} from "date-fns";

export function formatFrequency(
  type: ChargeFrequencyType,
  interval: number | null
): string {
  // Handle one-time charges
  if (type === ChargeFrequencyType.ONCE) {
    return "one-time";
  }

  const intervalText = interval && interval > 1 ? `${interval} ` : "";

  switch (type) {
    case ChargeFrequencyType.DAY:
      return interval && interval > 1 ? `every ${intervalText}days` : "daily";
    case ChargeFrequencyType.WEEK:
      return interval && interval > 1 ? `every ${intervalText}weeks` : "weekly";
    case ChargeFrequencyType.MONTH:
      return interval && interval > 1
        ? `every ${intervalText}months`
        : "monthly";
    case ChargeFrequencyType.YEAR:
      return interval && interval > 1 ? `every ${intervalText}years` : "yearly";
    default:
      return "unknown";
  }
}

/**
 * Calculate the minimum allowed date for the next price change based on frequency.
 * For recurring charges, the next change must align with the period boundaries:
 * - Monthly: Must be on the same day of month (e.g., if started on 1st, next must be 1st)
 * - Weekly: Must be on the same day of week (e.g., if started Sunday, next must be Sunday)
 * - Daily: Can be any day after the interval
 *
 * This ensures non-fractional periods and avoids confusion about which price applies.
 *
 * @param frequencyType - The type of charge frequency
 * @param interval - The interval for the frequency (e.g., 2 for "every 2 months")
 * @param latestEffectiveDate - The date when the latest price became effective
 * @returns The minimum date for the next price change (start of next period)
 */
export function getMinimumNextEffectiveDate(
  frequencyType: ChargeFrequencyType,
  interval: number | null,
  latestEffectiveDate: Date
): Date {
  const effectiveDate = startOfDay(latestEffectiveDate);
  const intervalValue = interval ?? 1;

  // For one-time charges, next change can happen immediately
  if (frequencyType === ChargeFrequencyType.ONCE) {
    return effectiveDate;
  }

  // Calculate the start of the next period (maintaining alignment)
  let nextPeriodStart: Date;

  switch (frequencyType) {
    case ChargeFrequencyType.DAY:
      // Next period starts after interval days
      nextPeriodStart = addDays(effectiveDate, intervalValue);
      break;
    case ChargeFrequencyType.WEEK:
      // Next period starts after interval weeks (same day of week)
      nextPeriodStart = addWeeks(effectiveDate, intervalValue);
      break;
    case ChargeFrequencyType.MONTH:
      // Next period starts after interval months (same day of month)
      nextPeriodStart = addMonths(effectiveDate, intervalValue);
      break;
    case ChargeFrequencyType.YEAR:
      // Next period starts after interval years (same day of year)
      nextPeriodStart = addYears(effectiveDate, intervalValue);
      break;
    default:
      // Unknown frequency type, default to next day
      nextPeriodStart = addDays(effectiveDate, 1);
  }

  return nextPeriodStart;
}

/**
 * Check if a proposed effective date conforms to the charge frequency rules.
 * The date must align with the period boundaries:
 * - Must be at least one full period after the latest effective date
 * - For monthly charges: Must be on the same day of month
 * - For weekly charges: Must be on the same day of week
 *
 * @param frequencyType - The type of charge frequency
 * @param interval - The interval for the frequency
 * @param latestEffectiveDate - The date when the latest price became effective
 * @param proposedDate - The proposed date for the next price change
 * @returns true if the proposed date is valid, false otherwise
 */
export function isValidEffectiveDate(
  frequencyType: ChargeFrequencyType,
  interval: number | null,
  latestEffectiveDate: Date,
  proposedDate: Date
): boolean {
  const effectiveDate = startOfDay(latestEffectiveDate);
  const proposed = startOfDay(proposedDate);
  const intervalValue = interval ?? 1;

  // For one-time charges, any date is valid
  if (frequencyType === ChargeFrequencyType.ONCE) {
    return true;
  }

  // Proposed date must be after the latest effective date
  if (isBefore(proposed, effectiveDate) || isSameDay(proposed, effectiveDate)) {
    return false;
  }

  // Check alignment based on frequency type
  switch (frequencyType) {
    case ChargeFrequencyType.DAY: {
      // For daily charges, just check if enough days have passed
      const daysDiff = differenceInDays(proposed, effectiveDate);
      return daysDiff >= intervalValue && daysDiff % intervalValue === 0;
    }

    case ChargeFrequencyType.WEEK: {
      // Must be on the same day of week as the original
      const originalDayOfWeek = getDay(effectiveDate);
      const proposedDayOfWeek = getDay(proposed);

      if (originalDayOfWeek !== proposedDayOfWeek) {
        return false;
      }

      // Must be at least interval weeks apart
      const weeksDiff = differenceInCalendarWeeks(proposed, effectiveDate);
      return weeksDiff >= intervalValue && weeksDiff % intervalValue === 0;
    }

    case ChargeFrequencyType.MONTH: {
      // Must be on the same day of month as the original
      const originalDayOfMonth = getDate(effectiveDate);
      const proposedDayOfMonth = getDate(proposed);

      if (originalDayOfMonth !== proposedDayOfMonth) {
        return false;
      }

      // Must be at least interval months apart
      const monthsDiff = differenceInCalendarMonths(proposed, effectiveDate);
      return monthsDiff >= intervalValue && monthsDiff % intervalValue === 0;
    }

    case ChargeFrequencyType.YEAR: {
      // Must be on the same day and month as the original
      const originalDayOfMonth = getDate(effectiveDate);
      const proposedDayOfMonth = getDate(proposed);
      const originalMonth = effectiveDate.getMonth();
      const proposedMonth = proposed.getMonth();

      if (
        originalDayOfMonth !== proposedDayOfMonth ||
        originalMonth !== proposedMonth
      ) {
        return false;
      }

      // Must be at least interval years apart
      const yearsDiff = differenceInCalendarYears(proposed, effectiveDate);
      return yearsDiff >= intervalValue && yearsDiff % intervalValue === 0;
    }

    default:
      return false;
  }
}

/**
 * Calculate how many full periods exist between two dates based on frequency.
 * Useful for determining if enough time has passed for a price change.
 *
 * @param frequencyType - The type of charge frequency
 * @param interval - The interval for the frequency
 * @param startDate - The start date
 * @param endDate - The end date
 * @returns The number of complete periods between the dates
 */
export function getCompletePeriodsBetweenDates(
  frequencyType: ChargeFrequencyType,
  interval: number | null,
  startDate: Date,
  endDate: Date
): number {
  const intervalValue = interval ?? 1;
  const start = startOfDay(startDate);
  const end = startOfDay(endDate);

  if (frequencyType === ChargeFrequencyType.ONCE) {
    return 0;
  }

  let totalUnits: number;

  switch (frequencyType) {
    case ChargeFrequencyType.DAY:
      totalUnits = differenceInDays(end, start);
      break;
    case ChargeFrequencyType.WEEK:
      totalUnits = differenceInCalendarWeeks(end, start);
      break;
    case ChargeFrequencyType.MONTH:
      totalUnits = differenceInCalendarMonths(end, start);
      break;
    case ChargeFrequencyType.YEAR:
      totalUnits = differenceInCalendarYears(end, start);
      break;
    default:
      return 0;
  }

  // Calculate how many complete periods fit in the time span
  return Math.floor(totalUnits / intervalValue);
}

/**
 * Generate a user-friendly error message explaining why an effective date is invalid.
 * Handles two cases: wrong date alignment and dates that are too early.
 * 
 * @param frequencyType - The type of charge frequency
 * @param frequencyInterval - The interval for the frequency
 * @param latestEffectiveDate - The date when the current price became effective
 * @param proposedDate - The proposed date that failed validation
 * @param minimumDate - The minimum allowed date (from getMinimumNextEffectiveDate)
 * @returns A user-friendly error message explaining the issue
 */
export function getEffectiveDateErrorMessage(
  frequencyType: ChargeFrequencyType,
  frequencyInterval: number | null,
  latestEffectiveDate: Date,
  proposedDate: Date,
  minimumDate: Date
): string {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  
  const isTooEarly = proposedDate < minimumDate;
  const requiredDay = latestEffectiveDate.getDate();

  switch (frequencyType) {
    case ChargeFrequencyType.MONTH: {
      if (isTooEarly) {
        const minMonth = minimumDate.getMonth();
        const minYear = minimumDate.getFullYear();
        const nextMonth = new Date(minimumDate);
        nextMonth.setMonth(nextMonth.getMonth() + (frequencyInterval ?? 1));
        const nextMonthName = months[nextMonth.getMonth()];
        return `Too early. Next valid: ${months[minMonth]} ${requiredDay}, ${minYear} (then ${nextMonthName} ${requiredDay}...)`;
      } else {
        return `Must be on day ${requiredDay} of the month (current prices started on day ${requiredDay})`;
      }
    }

    case ChargeFrequencyType.WEEK: {
      const requiredDayOfWeek = latestEffectiveDate.getDay();
      const selectedDayOfWeek = proposedDate.getDay();
      
      if (isTooEarly) {
        const minMonth = minimumDate.getMonth();
        const minDay = minimumDate.getDate();
        const nextWeek = new Date(minimumDate);
        nextWeek.setDate(nextWeek.getDate() + (7 * (frequencyInterval ?? 1)));
        const nextWeekDay = nextWeek.getDate();
        return `Too early. Next valid: ${months[minMonth]} ${minDay} (${dayNames[requiredDayOfWeek]}), then ${nextWeekDay}...`;
      } else {
        return `Must be on ${dayNames[requiredDayOfWeek]} (current prices started on ${dayNames[requiredDayOfWeek]}, selected date is ${dayNames[selectedDayOfWeek]})`;
      }
    }

    case ChargeFrequencyType.YEAR: {
      const requiredMonth = latestEffectiveDate.getMonth();
      const requiredDayOfMonth = latestEffectiveDate.getDate();
      
      if (isTooEarly) {
        const minYear = minimumDate.getFullYear();
        const nextYear = minYear + (frequencyInterval ?? 1);
        return `Too early. Next valid: ${months[requiredMonth]} ${requiredDayOfMonth}, ${minYear} (then ${months[requiredMonth]} ${requiredDayOfMonth}, ${nextYear}...)`;
      } else {
        return `Must be on ${months[requiredMonth]} ${requiredDayOfMonth} (current prices started on ${months[requiredMonth]} ${requiredDayOfMonth})`;
      }
    }

    case ChargeFrequencyType.DAY: {
      const intervalValue = frequencyInterval ?? 1;
      const minMonth = minimumDate.getMonth();
      const minDay = minimumDate.getDate();
      
      // Calculate next few valid dates
      const nextDate1 = new Date(minimumDate);
      nextDate1.setDate(nextDate1.getDate() + intervalValue);
      const next1Day = nextDate1.getDate();
      
      const nextDate2 = new Date(nextDate1);
      nextDate2.setDate(nextDate2.getDate() + intervalValue);
      const next2Day = nextDate2.getDate();
      
      return `Must be in ${intervalValue}-day interval${intervalValue > 1 ? 's' : ''}. Earliest: ${months[minMonth]} ${minDay} (then ${next1Day}, ${next2Day}...)`;
    }

    case ChargeFrequencyType.ONCE:
      return "One-time charges can be updated at any time";

    default:
      return "Invalid date alignment";
  }
}
