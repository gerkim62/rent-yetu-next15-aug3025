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
import { ChevronDown, ChevronRight, Pencil, Plus, Receipt, Trash2 } from "lucide-react";
import { format } from "date-fns-tz";
import { formatCurrency } from "@/lib/format";
import { LOCAL_TIMEZONE } from "@/shared/constants/date";
import { UpsertDiscountModal } from "./upsert";
import { BulkDiscountModal } from "./bulk-discount-modal";
import { deleteDiscount } from "../actions/delete-discount";
import { PaymentMethod } from "@prisma/client";
import Link from "next/link";

interface Discount {
  id?: number;
  amount: number;
  paidAt: Date | string;
  method?: keyof typeof PaymentMethod;
  description?: string | null;
  type?: string;
  tenancyId?: number;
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

interface PropertyOption {
  id: number;
  name: string;
}

interface DiscountsGroupedTableProps {
  groupedDiscounts: GroupedDiscount[];
  tenancies: TenancyOption[];
  properties: PropertyOption[];
  hasFilters?: boolean;
}

export function DiscountsGroupedTable({
  groupedDiscounts,
  tenancies,
  properties,
  hasFilters = false,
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
      <div className="flex flex-col items-center justify-center py-8">
        <Receipt className="mb-4 h-12 w-12 text-muted-foreground" />
        <h3 className="mb-2 text-lg font-semibold">No discounts found</h3>
        <p className="text-muted-foreground mb-4">
          {hasFilters
            ? "No discounts match your current filters."
            : "Get started by adding your first discount."}
        </p>
        {hasFilters ? (
          <Button asChild variant="link">
            <Link href={
              {
                pathname: "/discounts",
                query: {
                  tenantStatus: "all",
                },

              }
            }>Clear filters</Link>
          </Button>
        ) : (
          <BulkDiscountModal tenancies={tenancies} properties={properties}>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Discount
            </Button>
          </BulkDiscountModal>
        )}
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12"></TableHead>
          <TableHead>Tenant</TableHead>
          <TableHead>Unit Occupied</TableHead>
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
                <Badge variant="outline">{group.unit.name}</Badge> - <span className="italic text-sm">{group.unit.property.name}</span>
              </TableCell>
              <TableCell className="font-semibold text-primary">
                {formatCurrency(group.totalDiscount, "Ksh")}
              </TableCell>
              <TableCell>{group.discountCount}</TableCell>
            </TableRow>

            {expandedTenants.has(group.tenancyId) && (
              <TableRow>
                <TableCell colSpan={6} className="bg-muted/30">
                  <div className="space-y-2 py-2">
                    {group.discounts.length === 0 ? (
                      <div className="flex flex-col items-center justify-center p-6 bg-background rounded border border-dashed">
                        <p className="text-sm text-muted-foreground mb-3">
                          No discounts for this tenant yet
                        </p>
                        <UpsertDiscountModal
                          tenancies={tenancies.filter(
                            (t) => t.id === group.tenancyId
                          )}
                          discount={null}
                        >
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Add Discount
                          </Button>
                        </UpsertDiscountModal>
                      </div>
                    ) : (
                      <>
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
                                <span className="text-sm text-muted-foreground">
                                  {format(new Date(discount.paidAt), "PPP", { timeZone: LOCAL_TIMEZONE })}
                                </span>
                              </div>
                              {discount.description && (
                                <p className="text-sm text-muted-foreground">
                                  {discount.description}
                                </p>
                              )}
                            </div>
                            <div className="flex gap-2">
                              <UpsertDiscountModal
                                tenancies={tenancies.filter(
                                  (t) => t.id === group.tenancyId
                                )}
                                discount={{
                                  id: discount.id,
                                  amount: discount.amount,
                                  paidAt: discount.paidAt,
                                  description:
                                    discount.description ?? undefined,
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
                        <div className="flex justify-end pt-2">
                          <UpsertDiscountModal
                            tenancies={tenancies.filter(
                              (t) => t.id === group.tenancyId
                            )}
                            discount={null}
                          >
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Plus className="h-4 w-4 mr-2" />
                              Add Another Discount
                            </Button>
                          </UpsertDiscountModal>
                        </div>
                      </>
                    )}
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
