import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DollarSign, Plus } from "lucide-react";
import { getRents } from "@/features/rent/server/get-rents";
import { loadRentFiltersSearchParams } from "@/features/rent/search-params/filters";
import { loadPaginationSearchParams } from "@/shared/search-params/pagination";
import { ActiveRentsTable } from "@/features/rent/components/active-rents-table";
import { BulkUpdateRentModal } from "@/features/rent/components/bulk-update-rent-modal";
import { FilterBar } from "@/shared/components/filter-bar";
import SearchInput from "@/shared/components/search-input";
import Pagination from "@/shared/components/pagination";
import { ExportRents } from "@/features/rent/components/export-rents";
import { ErrorLoading } from "@/shared/components";
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from "@/components/ui/empty";
import Link from "next/link";
import { isNonEmptyArray } from "@/types/utils";
import { ClientOnly } from "@/components/client-only";

export default async function RentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[]>>;
}) {
  const awaitedSearchParams = await searchParams;
  const filters = loadRentFiltersSearchParams(awaitedSearchParams);
  const { page, limit } = loadPaginationSearchParams(awaitedSearchParams);

  // Fetch rents data
  const rentsResult = await getRents({ ...filters, page, limit });

  console.log("Rents Result:", rentsResult);

  if (!rentsResult?.data?.success) {
    return (
      <div className="flex-1 space-y-4">
        <h1 className="text-3xl font-bold tracking-tight">Rent Management</h1>
        <Card>
          <CardContent className="py-8">
            <ErrorLoading
              title="Error loading rents"
              subtitle={rentsResult?.data?.message || "Failed to load rents"}
              icon={<DollarSign />}
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  const {
    payload: { rents: activeRents, properties },
    pagination,
  } = rentsResult.data;

  const propertyOptions = properties.map((property) => ({
    value: property.id.toString(),
    label: property.name,
  }));

  // Helper to produce a non-empty mutable tuple for FilterBar.
  const propertyOptionsForFilter: [
    { value: string; label: string },
    ...{ value: string; label: string }[]
  ] = isNonEmptyArray(propertyOptions)
      ? propertyOptions
      : [{ value: "", label: "No properties" }];

  return (
    <div className="flex-1 space-y-4">
      <div className="flex flex-col items-center justify-between">
        <div className="flex items-center justify-between gap-4 w-full">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Manage Rent</h1>
            <p className="hidden md:block text-muted-foreground mt-1">
              Set and manage rental rates
            </p>
          </div>
          {filters.property !== "" && (
            <BulkUpdateRentModal propertyId={filters.property}>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Rent
              </Button>
            </BulkUpdateRentModal>
          )}
        </div>
      </div>

      {filters.property !== "" && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
              <FilterBar
                filters={[
                  {
                    searchParam: "property",
                    placeholder: "Select Property",
                    options: propertyOptionsForFilter,
                  },
                ]}
              />

              {/* Search input is a client component that uses the shared `q` query param */}

              <div className="ml-auto w-full sm:w-[320px]">
                <SearchInput />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Active Rents Table */}
      <Card className="rounded px-0 shadow-none w-full sm:border border-0 sm:shadow">
        <CardHeader className="px-0">
          <div className="flex items-center justify-between sm:px-4 px-0">
            <div>
              <CardTitle>Active Rents</CardTitle>
              <CardDescription className="hidden sm:block">
                Current rent amount for each unit
              </CardDescription>
            </div>
            {filters.property === "" ? null : (
              <ExportRents
              visibleData={activeRents.map((rent) => ({
                "Unit ID": rent.unit.id,
                "Unit Name": rent.unit.name,
                "Property ID": rent.unit.property.id,
                "Property Name": rent.unit.property.name,
                "Property Location": rent.unit.property.location,
                "Current Rent (Ksh)": rent.amount.toFixed(2),
                "Effective Since": new Date(rent.validFrom)
                  .toISOString()
                  .split("T")[0],
                "Valid Until": rent.validUntil
                  ? new Date(rent.validUntil).toISOString().split("T")[0]
                  : "Ongoing",
                "Rent Status": "Active",
              }))}
              />
            )}
          </div>
        </CardHeader>
        <CardContent className="border sm:border-0 rounded sm:px-4 px-0">
          {filters.property === "" ? (
            properties.length === 0 ? (
              <Empty>
                <EmptyHeader>
                  <EmptyTitle>No properties yet</EmptyTitle>
                  <EmptyDescription>
                    Create your first property to start managing rents.
                  </EmptyDescription>
                </EmptyHeader>
                <div className="flex justify-center">
                  <Button asChild>
                    <Link href="/properties">Go to Properties</Link>
                  </Button>
                </div>
              </Empty>
            ) : (
              <Empty>
                <EmptyHeader>
                  <EmptyTitle>Select a property</EmptyTitle>
                  <EmptyDescription>
                    Choose a property to view and manage its rents.
                  </EmptyDescription>
                </EmptyHeader>
                <div className="flex justify-center">
                  <ClientOnly>
                    <FilterBar
                      filters={[
                        {
                          searchParam: "property",
                          placeholder: "Select Property",
                          options: propertyOptionsForFilter,
                        },
                      ]}
                    />
                  </ClientOnly>
                </div>
              </Empty>
            )
          ) : (
            <>
              <ActiveRentsTable
                rents={activeRents}
                  hasFilters={filters.property !== ""}
                propertyId={filters.property}
              />

              {pagination.totalPages > 1 && (
                <div className="mt-6 border-t py-4">
                  <Pagination
                    {...pagination}
                    existingSearchParams={awaitedSearchParams}
                  />
                </div>
              )}
            </>
          )}
        </CardContent>

      </Card>
    </div>
  );
}
