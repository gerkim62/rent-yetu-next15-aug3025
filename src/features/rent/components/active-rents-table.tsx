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
import { RentHistorySheet } from "./rent-history-sheet";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/format";
import { Rent } from "@prisma/client";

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
}

export function ActiveRentsTable({ rents }: ActiveRentsTableProps) {
  if (rents.length === 0) {
    return (
      <Card className="bg-muted">
        <CardContent className="">
          <p className="text-center">No active rents found.</p>
        </CardContent>
      </Card>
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
