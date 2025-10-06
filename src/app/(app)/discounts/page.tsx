import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import DiscountFilters from "@/features/discounts/components/filters";
import { BulkDiscountModal } from "@/features/discounts/components/bulk-discount-modal";
import { DiscountsGroupedTable } from "@/features/discounts/components/discounts-grouped-table";
import { discountsFiltersSearchParams } from "@/features/discounts/search-params/filters";
import { getDiscountsGrouped } from "@/features/discounts/server/get-discounts-grouped";
import { getDiscountStats } from "@/features/discounts/server/get-discount-stats";
import { getTenanciesForDiscount } from "@/features/discounts/server/get-tenancies";
import { formatCurrency } from "@/lib/format";
import { StatCard, StatsGrid } from "@/shared/components";
import { format } from "date-fns";
import { createLoader } from "nuqs/server";
import { DollarSign, Plus, Receipt, TrendingUp, Users } from "lucide-react";
import { getProperties } from "@/shared/server/properties";
import Pagination from "@/shared/components/pagination";
import { ExportDiscounts } from "@/features/discounts/components/export-discounts";

export const dynamic = "force-dynamic";

export default async function DiscountsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[]>>;
}) {
  const awaitedSearchParams = await searchParams;

  // Load search params for URL state
  const loadedParams = createLoader(discountsFiltersSearchParams)(
    awaitedSearchParams
  );

  const [result, statsResult, tenanciesResult, propertiesResult] =
    await Promise.all([
      getDiscountsGrouped(loadedParams),
      getDiscountStats(),
      getTenanciesForDiscount(),
      getProperties(),
    ]);

  console.log({ result, statsResult, tenanciesResult, propertiesResult });

  if (!result?.data?.success || !result?.data?.payload) {
    console.error("Error loading discounts:", result);
    return (
      <div className="flex-1 space-y-4">
        <div className="flex flex-col items-center justify-between">
          <div className="flex items-center justify-between gap-4 w-full">
            <h1 className="text-3xl font-bold tracking-tight">Discounts</h1>
            <div className="flex items-center gap-2">
              <BulkDiscountModal tenancies={[]} properties={[]}>
                <Button disabled>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Discount
                </Button>
              </BulkDiscountModal>
            </div>
          </div>
          <p className="text-muted-foreground mt-1 w-full">
            {result?.data?.success
              ? "Manage tenant discounts and waivers"
              : result?.data?.message || "Failed to load discounts"}
          </p>
        </div>
        <Card>
          <CardContent className="py-8">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Receipt />
                </EmptyMedia>
                <EmptyTitle>
                  {result?.data?.success
                    ? "No discounts found"
                    : "Error loading discounts"}
                </EmptyTitle>
                <EmptyDescription>
                  {result?.data?.success
                    ? "Get started by adding your first discount."
                    : result?.data?.message || "Failed to load discounts"}
                </EmptyDescription>
              </EmptyHeader>
              {result?.data?.success && (
                <EmptyContent>
                  <BulkDiscountModal tenancies={[]} properties={[]}>
                    <Button disabled>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Discount
                    </Button>
                  </BulkDiscountModal>
                </EmptyContent>
              )}
            </Empty>
          </CardContent>
        </Card>
      </div>
    );
  }

  const groupedDiscounts = result.data.payload;
  let stats = {
    totalDiscounts: 0,
    totalAmount: 0,
    thisMonthAmount: 0,
    thisMonthCount: 0,
    tenantsWithDiscounts: 0,
  };
  if (statsResult?.data?.success && statsResult?.data?.payload) {
    stats = statsResult.data.payload;
  }
  const tenancies =
    tenanciesResult?.data?.success && tenanciesResult?.data?.payload
      ? tenanciesResult.data.payload.map((t) => ({
          id: t.id,
          label: `${t.tenant.name}  ${t.unit.property.name} / ${t.unit.name}`,
        }))
      : [];
  const properties =
    propertiesResult?.data?.success && propertiesResult?.data?.payload
      ? propertiesResult.data.payload.map((p) => ({ id: p.id, name: p.name }))
      : [];
  const { totalDiscounts, totalAmount, thisMonthAmount, tenantsWithDiscounts } =
    stats;

  return (
    <div className="flex-1 space-y-4">
      <div className="flex flex-col items-center justify-between">
        <div className="flex items-center justify-between gap-4 w-full">
          <h1 className="text-3xl font-bold tracking-tight">Discounts</h1>
          <div className="flex items-center gap-2">
            <BulkDiscountModal tenancies={tenancies} properties={properties}>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Discount
              </Button>
            </BulkDiscountModal>
          </div>
        </div>
        <p className="hidden md:block text-muted-foreground mt-1 w-full">
          Manage tenant discounts and waivers
        </p>
      </div>
      <StatsGrid>
        <StatCard
          title="Total Discounts"
          value={totalDiscounts.toString()}
          description="All discount records"
          icon={Receipt}
        />
        <StatCard
          title="Total Amount"
          value={formatCurrency(totalAmount, "Ksh")}
          description="Sum of all discounts"
          icon={DollarSign}
          valueClassName="text-2xl font-bold text-primary"
        />
        <StatCard
          title={`${format(new Date(), "MMMM")} Discounts`}
          value={formatCurrency(thisMonthAmount, "Ksh")}
          description="This month's total"
          icon={TrendingUp}
        />
        <StatCard
          title="Tenants with Discounts"
          value={tenantsWithDiscounts.toString()}
          description="Unique tenants"
          icon={Users}
        />
      </StatsGrid>
      <DiscountFilters properties={properties} />
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Discounts by Tenant</CardTitle>
              <CardDescription className="hidden sm:block">
                View discounts grouped by tenant with expandable details
              </CardDescription>
            </div>
            <ExportDiscounts
              visibleData={groupedDiscounts.flatMap((group) =>
                group.discounts.map((discount) => ({
                  "Discount ID": discount.id,
                  "Tenant ID": group.tenant.id,
                  "Tenant Name": group.tenant.name,
                  "Tenant Phone": group.tenant.phone || "",
                  "Tenant Email": group.tenant.email || "",
                  "Unit ID": group.unit.id,
                  "Unit Name": group.unit.name,
                  "Property ID": group.unit.property.id,
                  "Property Name": group.unit.property.name,
                  "Property Location": group.unit.property.location || "",
                  "Amount (Ksh)": discount.amount.toFixed(2),
                  "Applied At": new Date(discount.paidAt).toISOString().split("T")[0],
                  Method: discount.method?.replace(/_/g, " ") || "",
                  Description: discount.description || "-",
                  Reference: "-", // not available
                  Type: discount.type || "",
                }))
              )}
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <DiscountsGroupedTable
              groupedDiscounts={groupedDiscounts}
              tenancies={tenancies}
              properties={properties}
              hasFilters={
                (loadedParams.propertyId !== "" && loadedParams.propertyId !== "all") || 
                (loadedParams.q !== "" && loadedParams.q !== undefined)
              }
            />
          </div>
        </CardContent>
      </Card>
      <Pagination
        {...result.data.pagination}
        existingSearchParams={awaitedSearchParams}
      />
    </div>
  );
}
