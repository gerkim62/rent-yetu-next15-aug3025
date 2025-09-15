import "server-only";

import { getRentHistory } from "@/features/rent/server/get-rent-history";
import { RentHistoryTable } from "./rent-history-table";

interface RentHistoryWrapperProps {
  propertyId: number;
}

export async function RentHistoryWrapper({
  propertyId,
}: RentHistoryWrapperProps) {
  try {
    const data = await getRentHistory({ propertyId });
    return <RentHistoryTable initialData={data} propertyId={propertyId} />;
  } catch (error) {
    return (
      <div className="text-center py-8 text-red-500">
        Failed to load rent history:{" "}
        {error instanceof Error ? error.message : "Unknown error"}
      </div>
    );
  }
}
