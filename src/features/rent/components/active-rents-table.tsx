import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Home, History, Plus } from "lucide-react";
import { AddRentModal } from "./add-rent-modal";
import { BulkAddRentModal } from "./bulk-add-rent-modal";
import { RentHistorySheet } from "./rent-history-sheet";
import { formatCurrency, formatDate } from "@/lib/format";
import { Rent } from "@prisma/client";
import Link from "next/link";

type UnitWithProperty = {
  id: number;
  name: string;
  property: { id: number; name: string };
};

type RentWithUnit = Rent & {
  unit: UnitWithProperty;
  latestRent: Pick<Rent, "validFrom"> | null;
};

interface ActiveRentsTableProps {
  rents: RentWithUnit[];
  hasFilters?: boolean;
  propertyId?: string;
}

export function ActiveRentsTable({ rents, hasFilters = false, propertyId }: ActiveRentsTableProps) {
  if (rents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8">
        <Home className="mb-4 h-12 w-12 text-muted-foreground" />
        <h3 className="mb-2 text-lg font-semibold">No active rents found</h3>
        <p className="text-muted-foreground mb-4">
          {hasFilters
            ? "No rents match your current filters."
            : "Get started by adding rent to your units."}
        </p>
        {hasFilters ? (
          <Button asChild variant="link">
            <Link href="/rent">Clear filters</Link>
          </Button>
        ) : propertyId ? (
          <BulkAddRentModal propertyId={propertyId}>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Rent
            </Button>
          </BulkAddRentModal>
        ) : null}
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Unit</TableHead>
          <TableHead>Current Rent</TableHead>
          <TableHead>Effective Since</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rents.map((rent) => (
          <TableRow key={rent.id}>
            <TableCell>
              <div className="flex items-center gap-2">
                <Home className="w-4 h-4 text-muted-foreground" />
                <span className="font-medium">{rent.unit.name}</span>
              </div>
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-1">
                <span className="font-semibold">
                  {formatCurrency(rent.amount, "Ksh")}
                </span>
              </div>
            </TableCell>
            <TableCell>{formatDate(rent.validFrom)}</TableCell>
            <TableCell>
              <span className="hidden">
                {/* 
                when i remove this, some rows view history button disappear mysteriously. if anyone knows why, please tell me. gerkim62@gmail.com
                */}
                {JSON.stringify(rent)}
              </span>
              <div className="flex items-center gap-3">
                <RentHistorySheet unit={rent.unit}>
                  <Button variant="ghost" size="sm">
                    <History className="w-4 h-4 mr-1" />
                    View History
                  </Button>
                </RentHistorySheet>
                <AddRentModal
                  unit={{
                    id: rent.unit.id,
                    name: rent.unit.name,
                    property: rent.unit.property,
                    currentRent: {
                      amount: rent.amount,
                      validFrom: rent.validFrom,
                      id: rent.id,
                    },
                    latestRent: rent.latestRent,
                  }}
                >
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-green-600 hover:text-green-700"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Update Rent
                  </Button>
                </AddRentModal>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
