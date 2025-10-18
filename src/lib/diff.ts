// Produces a simple human readable diff for shallow objects.
// Format: key: old -> new (one per line). Undefined / null normalized.

import { format } from "date-fns-tz";
import { LOCAL_TIMEZONE } from "@/shared/constants/date";

// Complex (object/array/date) values are JSON-stringified compactly.
export function diffObjects<T extends Record<string, unknown>>(
  before: T,
  after: T
): string {
  const seen = new Set<string>();
  const lines: string[] = [];

  const allKeys: (keyof T)[] = Array.from(
    new Set([
      ...(before ? Object.keys(before) : []),
      ...(after ? Object.keys(after) : []),
    ])
  );

  for (const key of allKeys) {
    seen.add(String(key));
    const oldVal = before?.[key];
    const newVal = after?.[key];
    if (isSame(oldVal, newVal)) continue;
    lines.push(`${String(key)}: ${formatVal(oldVal)} -> ${formatVal(newVal)}`);
  }

  return lines.join("; "); // single line friendly; caller can split if needed
}

function isSame(a: unknown, b: unknown) {
  // Shallow compare plus JSON string for objects
  if (a === b) return true;
  if (typeof a === "object" && typeof b === "object") {
    try {
      return JSON.stringify(a) === JSON.stringify(b);
    } catch {
      return false;
    }
  }
  return false;
}

function formatVal(v: unknown): string {
  if (v === undefined) return "<undefined>";
  if (v === null) return "<null>";
  if (v instanceof Date) return format(v, "yyyy-MM-dd HH:mm:ss", { timeZone: LOCAL_TIMEZONE });
  const t = typeof v;
  if (typeof v === "string") return v.length ? JSON.stringify(v) : '""';
  if (t === "number" || t === "boolean") return String(v);
  if (t === "object") {
    try {
      const json = JSON.stringify(v);
      return json.length > 60 ? json.slice(0, 57) + "…" : json;
    } catch {
      return "[object]";
    }
  }
  if (t === "function") return "<fn>";
  return String(v);
}

export default diffObjects;
