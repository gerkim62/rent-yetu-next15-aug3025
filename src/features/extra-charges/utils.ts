import { ChargeFrequencyType } from "@prisma/client";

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
