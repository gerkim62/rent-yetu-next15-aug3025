import "server-only";

import { getProperties } from "@/features/properties/server/get-properties";
import { PropertySelector } from "./property-selector";
import { getReadableActionResult } from "@/lib/safe-action";

export async function PropertySelectorWrapper() {
  try {
    const result = await getProperties();
    const readable = getReadableActionResult(result);

    if (readable.success && readable.data) {
      return <PropertySelector initialProperties={readable.data as any[]} />;
    } else {
      return (
        <div className="text-red-500">
          Failed to load properties: {readable.message}
        </div>
      );
    }
  } catch (error) {
    return (
      <div className="text-red-500">
        Failed to load properties:{" "}
        {error instanceof Error ? error.message : "Unknown error"}
      </div>
    );
  }
}
