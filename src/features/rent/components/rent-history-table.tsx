"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Pencil, Calendar } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

interface RentItem {
  id: number | string;
  unit?: {
    id: number | string;
    name: string | null;
    propertyId: number;
  } | null;
  amount: number;
  validFrom: string | Date;
  validUntil?: string | Date | null;
  createdAt: string | Date;
}

interface RentHistoryTableProps {
  propertyId: number;
  initialData: {
    items: RentItem[];
    pagination: {
      page: number;
      pageSize: number;
      total: number;
      pageCount: number;
    };
  };
}

export function RentHistoryTable({
  propertyId,
  initialData,
}: RentHistoryTableProps) {
  const [items] = useState(initialData.items);

  const now = new Date();

  if (!propertyId) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Please select a property to view rent history.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Rent History</h2>
        <Button
          size="sm"
          variant="outline"
          onClick={() => window.location.reload()}
        >
          Refresh
        </Button>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          No rent history found for this property.
        </div>
      ) : (
        <div className="border rounded-md">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Unit Name</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Effective From</TableHead>
                <TableHead>Effective Until</TableHead>
                <TableHead>Created At</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((rent) => {
                const isHistorical = new Date(rent.validFrom) < now;
                const isFuture = new Date(rent.validFrom) > now;

                return (
                  <TableRow key={rent.id}>
                    <TableCell className="font-medium">
                      {rent.unit?.name || "Unknown Unit"}
                    </TableCell>
                    <TableCell>
                      <span className="font-mono">
                        ${rent.amount.toLocaleString()}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        {format(new Date(rent.validFrom), "MMM dd, yyyy")}
                        {isFuture && <Badge variant="secondary">Future</Badge>}
                      </div>
                    </TableCell>
                    <TableCell>
                      {rent.validUntil ? (
                        format(new Date(rent.validUntil), "MMM dd, yyyy")
                      ) : (
                        <Badge variant="outline">Current</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {format(new Date(rent.createdAt), "MMM dd, yyyy")}
                    </TableCell>
                    <TableCell>
                      {isHistorical && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            // TODO: Open edit dialog
                            toast.info("Edit functionality coming soon");
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
