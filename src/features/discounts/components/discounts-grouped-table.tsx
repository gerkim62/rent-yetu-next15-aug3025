"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { ActionButton } from "@/components/ui/action-button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ChevronDown, ChevronRight, Pencil, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { formatCurrency } from "@/lib/format";
import { UpsertDiscountModal } from "./upsert";
import { deleteDiscount } from "../actions/delete-discount";
import { TransactionMethod } from "@prisma/client";

interface Discount {
  id: number;
  amount: number;
  paidAt: Date | string;
  method: keyof typeof TransactionMethod;
  description: string | null;
  reference: string | null;
  type: string;
}

interface GroupedDiscount {
  tenancyId: number;
  tenant: {
    id: number;
    name: string;
    email: string | null;
    phone: string | null;
  };
  unit: {
    id: number;
    name: string;
    property: {
      id: number;
      name: string;
      location: string | null;
    };
  };
  discounts: Discount[];
  totalDiscount: number;
  discountCount: number;
}

interface TenancyOption {
  id: number;
  label: string;
}

interface DiscountsGroupedTableProps {
  groupedDiscounts: GroupedDiscount[];
  tenancies: TenancyOption[];
}

export function DiscountsGroupedTable({
  groupedDiscounts,
  tenancies,
}: DiscountsGroupedTableProps) {
  const [expandedTenants, setExpandedTenants] = React.useState<Set<number>>(
    new Set()
  );

  const toggleExpand = (tenancyId: number) => {
    const newExpanded = new Set(expandedTenants);
    if (newExpanded.has(tenancyId)) {
      newExpanded.delete(tenancyId);
    } else {
      newExpanded.add(tenancyId);
    }
    setExpandedTenants(newExpanded);
  };

  if (groupedDiscounts.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No discounts found
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12"></TableHead>
          <TableHead>Tenant</TableHead>
          <TableHead>Unit</TableHead>
          <TableHead>Property</TableHead>
          <TableHead>Total Discount</TableHead>
          <TableHead>Discounts</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {groupedDiscounts.map((group) => (
          <React.Fragment key={group.tenancyId}>
            <TableRow
              className="cursor-pointer hover:bg-muted/50"
              onClick={() => toggleExpand(group.tenancyId)}
            >
              <TableCell>
                {expandedTenants.has(group.tenancyId) ? (
                  <ChevronDown className="w-5 h-5 text-muted-foreground" />
                ) : (
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                )}
              </TableCell>
              <TableCell>
                <div className="space-y-1">
                  <p className="font-medium">{group.tenant.name}</p>
                  {group.tenant.email && (
                    <p className="text-sm text-muted-foreground">
                      {group.tenant.email}
                    </p>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline">{group.unit.name}</Badge>
              </TableCell>
              <TableCell>{group.unit.property.name}</TableCell>
              <TableCell className="font-semibold text-primary">
                {formatCurrency(group.totalDiscount, "Ksh")}
              </TableCell>
              <TableCell>{group.discountCount}</TableCell>
            </TableRow>

            {expandedTenants.has(group.tenancyId) && (
              <TableRow>
                <TableCell colSpan={6} className="bg-muted/30">
                  <div className="space-y-2 py-2">
                    {group.discounts.map((discount) => (
                      <div
                        key={discount.id}
                        className="flex items-center justify-between p-3 bg-background rounded border"
                      >
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-3">
                            <span className="font-semibold text-primary">
                              {formatCurrency(discount.amount, "Ksh")}
                            </span>
                            <Badge variant="secondary">
                              {String(discount.method).replaceAll("_", " ")}
                            </Badge>
                            <span className="text-sm text-muted-foreground">
                              {format(new Date(discount.paidAt), "PPP")}
                            </span>
                          </div>
                          {discount.description && (
                            <p className="text-sm text-muted-foreground">
                              {discount.description}
                            </p>
                          )}
                          {discount.reference && (
                            <p className="text-xs text-muted-foreground">
                              Ref: {discount.reference}
                            </p>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <UpsertDiscountModal
                            tenancies={tenancies}
                            discount={{
                              id: discount.id,
                              amount: discount.amount,
                              paidAt: discount.paidAt,
                              method: discount.method,
                              description: discount.description ?? undefined,
                              reference: discount.reference ?? undefined,
                              tenancyId: group.tenancyId,
                            }}
                          >
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Pencil className="h-4 w-4" />
                              <span className="sr-only">Edit discount</span>
                            </Button>
                          </UpsertDiscountModal>
                          <ActionButton
                            action={deleteDiscount.bind(null, {
                              id: Number(discount.id),
                            })}
                            requireAreYouSure
                            areYouSureDescription="This will permanently delete this discount."
                            yesText="Yes, delete"
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                            onClick={(e) => {
                              e?.stopPropagation();
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Delete discount</span>
                          </ActionButton>
                        </div>
                      </div>
                    ))}
                  </div>
                </TableCell>
              </TableRow>
            )}
          </React.Fragment>
        ))}
      </TableBody>
    </Table>
  );
}
