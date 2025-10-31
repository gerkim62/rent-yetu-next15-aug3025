import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BulkDiscountModal } from "@/features/discounts/components/bulk-discount-modal";
import { DiscountsGroupedTable } from "@/features/discounts/components/discounts-grouped-table";
import { ExportDiscounts } from "@/features/discounts/components/export-discounts";
import DiscountFilters from "@/features/discounts/components/filters";
import { discountsFiltersSearchParams } from "@/features/discounts/search-params/filters";
import { getDiscountStats } from "@/features/discounts/server/get-discount-stats";
import { getDiscountsGrouped } from "@/features/discounts/server/get-discounts-grouped";
import { getTenanciesForDiscount } from "@/features/discounts/server/get-tenancies";
import { formatCurrency } from "@/lib/format";
import { ErrorLoading, StatCard, StatsGrid } from "@/shared/components";
import Pagination from "@/shared/components/pagination";
import { LOCAL_TIMEZONE } from "@/shared/constants/date";
import { getProperties } from "@/shared/server/properties";
import { format } from "date-fns-tz";
import { DollarSign, Plus, Receipt, TrendingUp, Users } from "lucide-react";
import { createLoader } from "nuqs/server";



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
      getDiscountStats({
        propertyId: loadedParams.propertyId,
        tenantStatus: loadedParams.tenantStatus,
      }),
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
          </div>
          <p className="text-muted-foreground mt-1 w-full">
            {result?.data?.success
              ? "Manage tenant discounts and waivers"
              : result?.data?.message || "Failed to load discounts"}
          </p>
        </div>
        <Card>
          <CardContent className="py-8">
            <ErrorLoading
              title="Error loading discounts"
              subtitle={result?.data?.message || "Failed to load discounts"}
              icon={<Receipt />}
            />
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
    <div className="min-h-full bg-background">
      <div className="space-y-8">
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
            title={`${format(new Date(), "MMMM", {
              timeZone: LOCAL_TIMEZONE
          })} Discounts`}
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
        <Card className="bg-card rounded-xl shadow-none border-0 sm:shadow-sm sm:border  py-0">
        <div className="sm:p-6 lg:p-8">
        <CardHeader className="px-0">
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
                  "Applied At": new Date(discount.paidAt)
                    .toISOString()
                    .split("T")[0],
                  Method: discount.method?.replace(/_/g, " ") || "",
                  Description: discount.description || "-",
                  Reference: "-", // not available
                  Type: discount.type || "",
                }))
              )}
            />
          </div>
        </CardHeader>
        <CardContent className="px-0">
          <div className="overflow-x-auto sm:border-0 border rounded">
            <DiscountsGroupedTable
              groupedDiscounts={groupedDiscounts}
              tenancies={tenancies}
              properties={properties}
              hasFilters={
                (loadedParams.propertyId !== "" &&
                  loadedParams.propertyId !== "all") ||
                (loadedParams.tenantStatus !== "" &&
                  loadedParams.tenantStatus !== "all") ||
                (loadedParams.q !== "" && loadedParams.q !== undefined)
              }
            />
          </div>
        </CardContent>
        </div>
      </Card>
      <Pagination
        {...result.data.pagination}
        existingSearchParams={awaitedSearchParams}
      />
      </div>
    </div>
  );
}
