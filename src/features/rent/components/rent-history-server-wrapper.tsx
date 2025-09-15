"use client";

import { useEffect, useState } from "react";
import { getRentHistory } from "../server/get-rent-history";
import { RentHistoryTable } from "./rent-history-table";

interface RentHistoryServerWrapperProps {
  propertyId: number;
}

export function RentHistoryServerWrapper({
  propertyId,
}: RentHistoryServerWrapperProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!propertyId) return;

    setLoading(true);
    setError(null);

    // This won't work because getRentHistory is a server function
    // We need a different approach
    setError("Cannot call server function from client component");
    setLoading(false);
  }, [propertyId]);

  if (loading) {
    return <div className="text-center py-8">Loading rent history...</div>;
  }

  if (error) {
    return <div className="text-center py-8 text-red-500">Error: {error}</div>;
  }

  return <RentHistoryTable initialData={data} propertyId={propertyId} />;
}
