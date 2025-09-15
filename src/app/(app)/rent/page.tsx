import { getProperties } from "@/features/properties/server/get-properties";
import { getRentHistory } from "@/features/rent/server/get-rent-history";
import { getReadableActionResult } from "@/lib/safe-action";
import { RentPageClient } from "@/features/rent/components/rent-page-client";
import { RentHistoryTable } from "@/features/rent/components/rent-history-table";

export const metadata = {
  title: "Rent Management",
};

interface RentPageProps {
  searchParams: { propertyId?: string };
}

export default async function RentPage({ searchParams }: RentPageProps) {
  // Fetch properties on the server
  const propertiesResult = await getProperties();
  const readable = getReadableActionResult(propertiesResult);

  const properties = readable.success ? (readable.data as any[]) : [];
  const selectedPropertyId = searchParams.propertyId
    ? parseInt(searchParams.propertyId)
    : null;

  // Fetch rent history if property is selected
  let rentHistoryData = null;
  if (selectedPropertyId) {
    try {
      rentHistoryData = await getRentHistory({
        propertyId: selectedPropertyId,
      });
    } catch (error) {
      console.error("Failed to fetch rent history:", error);
    }
  }

  return (
    <div className="p-4 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Rent</h1>
        <p className="text-sm text-muted-foreground">
          Manage scheduled and historical rent amounts.
        </p>
      </div>

      <RentPageClient
        initialProperties={properties}
        selectedPropertyId={selectedPropertyId}
      />

      {selectedPropertyId && rentHistoryData && (
        <RentHistoryTable
          initialData={rentHistoryData}
          propertyId={selectedPropertyId}
        />
      )}

      {selectedPropertyId && !rentHistoryData && (
        <div className="text-center py-8 text-muted-foreground">
          No rent history found for this property.
        </div>
      )}
    </div>
  );
}
