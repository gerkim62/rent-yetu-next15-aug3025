"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { PropertySelector } from "./property-selector";
import { ScheduleRentChange } from "../../rent-new/components/schedule-rent-change";

interface RentPageClientProps {
  initialProperties: any[];
  selectedPropertyId: number | null;
}

export function RentPageClient({
  initialProperties,
  selectedPropertyId,
}: RentPageClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleRefreshData = () => {
    // Refresh the page to reload server data
    router.refresh();
  };

  const handlePropertyChange = (propertyId: number | null) => {
    const params = new URLSearchParams(searchParams);
    if (propertyId) {
      params.set("propertyId", propertyId.toString());
    } else {
      params.delete("propertyId");
    }
    router.push(`/rent?${params.toString()}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <PropertySelector
          initialProperties={initialProperties}
          value={selectedPropertyId}
          onValueChange={handlePropertyChange}
        />
        {selectedPropertyId && (
          <ScheduleRentChange
            propertyId={selectedPropertyId}
            onSuccess={handleRefreshData}
          />
        )}
      </div>
    </div>
  );
}
