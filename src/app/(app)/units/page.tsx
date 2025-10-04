import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Link from "next/link";
// import { Input } from "@/components/ui/input";
import { ActionButton } from "@/components/ui/action-button";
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
import { EndTenancyModal } from "@/features/tenants/components/end-tenancy-modal";
import { UpsertTenantModal } from "@/features/tenants/components/upsert";
import { deleteUnit } from "@/features/units/actions/delete-unit";
import { ExportUnits } from "@/features/units/components/export-units";
import { UpsertUnitModal } from "@/features/units/components/upsert";
import { loadUnitsSearchParams } from "@/features/units/search-params";
import { getUnits } from "@/features/units/server/get-units";
import { formatCurrency } from "@/lib/format";
import { StatCard, StatsGrid } from "@/shared/components";
import { FilterBar } from "@/shared/components/filter-bar";
import Pagination from "@/shared/components/pagination";
import SearchInput from "@/shared/components/search-input";
import { loadPaginationSearchParams } from "@/shared/search-params/pagination";
import { loadSearchQuerySearchParams } from "@/shared/search-params/search-query";
import { isNonEmptyArray } from "@/types/utils";
import {
  Building2,
  CheckCircle,
  DollarSign,
  Home,
  Pencil,
  Plus,
  Trash2,
  UserMinus,
  Users,
} from "lucide-react";

// TODO: impplement rent editing,
export default async function UnitsPage({ searchParams }: PageProps<"/units">) {
  const awaitedSearchParams = await searchParams;
  const { page, limit } = loadPaginationSearchParams(awaitedSearchParams);
  // Parse search params like properties page does
  const filters = loadUnitsSearchParams(awaitedSearchParams);
  const { q } = loadSearchQuerySearchParams(awaitedSearchParams);

  console.log(q);

  // Fetch units and property options
  const unitsResult = await getUnits({ ...filters, page, limit, search: q });
  const propertyOptions = unitsResult?.data?.success
    ? unitsResult.data.properties.map((p) => ({
        id: p.id,
        name: p.name,
        location: p.location ?? undefined,
      }))
    : [];

  const propertyFilterOptions = [
    { label: "All properties", value: "all" },
    ...propertyOptions.map((p) => ({
      label: p.name,
      value: String(p.id),
    })),
  ];

  if (!isNonEmptyArray(propertyFilterOptions)) {
    throw new Error("Property filter options must be non-empty");
  }

  const statusFilterOptions = [
    { label: "Any status", value: "all" },
    { label: "Occupied", value: "occupied" },
    { label: "Vacant", value: "vacant" },
  ];

  if (!isNonEmptyArray(statusFilterOptions)) {
    throw new Error("Status filter options must be non-empty");
  }

  const filterConfigs = [
    {
      searchParam: "property",
      placeholder: "All properties",
      options: propertyFilterOptions,
    },
    {
      searchParam: "status",
      placeholder: "Any status",
      options: statusFilterOptions,
    },
  ] as const;

  const { pagination } = unitsResult?.data || {};

  if (!unitsResult?.data?.success || !unitsResult?.data?.payload) {
    return (
      <div className="flex-1 space-y-4">
        <div className="flex flex-col items-center justify-between">
          <div className="flex items-center justify-between gap-4 w-full">
            <h1 className="text-3xl font-bold tracking-tight">Units</h1>
            <div className="flex items-center gap-2">
              <UpsertUnitModal properties={propertyOptions}>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Unit
                </Button>
              </UpsertUnitModal>
            </div>
          </div>
          <p className="text-muted-foreground mt-1 w-full">
            {unitsResult?.data?.success
              ? "Manage your rental units and properties"
              : unitsResult?.data?.message || "Failed to load units"}
          </p>
        </div>
        <Card>
          <CardContent className="py-8">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Building2 />
                </EmptyMedia>
                <EmptyTitle>
                  {unitsResult?.data?.success
                    ? "No units found"
                    : "Error loading units"}
                </EmptyTitle>
                <EmptyDescription>
                  {unitsResult?.data?.success
                    ? "Get started by adding your first unit."
                    : unitsResult?.data?.message || "Failed to load units"}
                </EmptyDescription>
              </EmptyHeader>
              {unitsResult?.data?.success && (
                <EmptyContent>
                  <UpsertUnitModal properties={propertyOptions}>
                    <Button>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Unit
                    </Button>
                  </UpsertUnitModal>
                </EmptyContent>
              )}
            </Empty>
          </CardContent>
        </Card>
      </div>
    );
  }

  const units = unitsResult.data.payload.map((u) => {
    const rentAmount = u.rentHistory?.[0]?.amount ?? 0;
    return {
      id: u.id,
      name: u.name,
      rentAmount,
      property: u.property.name,
      propertyId: u.property.id,
      propertyLocation: u.property.location,
      tenantName: u.tenancies[0]?.tenant.name ?? null,
      tenantId: u.tenancies[0]?.tenant.id ?? null,
      tenancyId: u.tenancies[0]?.id ?? null,
    };
  });

  // Calculate statistics from real data
  const { totalUnits, occupiedUnits, vacantUnits, totalRent } =
    unitsResult.data.stats;

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex flex-col items-center justify-between">
        <div className="flex items-center justify-between gap-4 w-full">
          <h1 className="text-3xl font-bold tracking-tight">Units</h1>
          <div className="flex items-center gap-2">
            <UpsertUnitModal properties={propertyOptions}>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Add Unit
              </Button>
            </UpsertUnitModal>
          </div>
        </div>
        <p className="text-muted-foreground mt-1 w-full">
          Manage your rental units and properties
        </p>
      </div>

      {/* Statistics Cards */}
      <StatsGrid>
        <StatCard
          title="Total Units"
          value={totalUnits}
          description={`Across ${propertyOptions.length} properties`}
          icon={Building2}
        />
        <StatCard
          title="Occupied"
          value={occupiedUnits}
          description={`${
            totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0
          }% occupancy`}
          icon={CheckCircle}
          iconClassName="h-4 w-4 text-green-600"
          valueClassName="text-2xl font-bold text-green-600"
        />
        <StatCard
          title="Vacant"
          value={vacantUnits}
          description="Ready for tenants"
          icon={Home}
          iconClassName="h-4 w-4 text-blue-600"
          valueClassName="text-2xl font-bold text-blue-600"
        />
        <StatCard
          title="Monthly Rent"
          value={formatCurrency(totalRent, "Ksh")}
          description="From occupied units"
          icon={DollarSign}
        />
      </StatsGrid>

      {/* Units Directory */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Units Directory</CardTitle>
              <CardDescription>Manage your rental units</CardDescription>
            </div>
            <ExportUnits />
          </div>
        </CardHeader>
        <CardContent>
          {/* Search & Filters (presentational only) */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
            <SearchInput placeholder="Search units, tenants, properties..." />

            <FilterBar filters={filterConfigs} />
          </div>
          {/* Results Count */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">
              Showing {units.length} units
            </p>
          </div>

          {/* Units Table */}
          <div className="rounded-md border">
            <div className="w-full overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Unit & Property</TableHead>
                    <TableHead>Tenant</TableHead>
                    <TableHead className="text-right">Rent</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {units.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="py-8">
                        <Empty>
                          <EmptyHeader>
                            <EmptyMedia variant="icon">
                              <Building2 />
                            </EmptyMedia>
                            <EmptyTitle>No units found</EmptyTitle>
                            <EmptyDescription>
                              {q ||
                              (filters.property && filters.property !== "all") ||
                              (filters.status && filters.status !== "all")
                                ? "Try adjusting your search or filters."
                                : "Get started by adding your first unit."}
                            </EmptyDescription>
                          </EmptyHeader>
                          {(q ||
                            (filters.property && filters.property !== "all") ||
                            (filters.status && filters.status !== "all")) ? (
                            <EmptyContent>
                              <Button asChild variant="link" size="sm">
                                <Link scroll={false} href={"/units"}>
                                  Clear Filters
                                </Link>
                              </Button>
                            </EmptyContent>
                          ) : (
                            <EmptyContent>
                              <UpsertUnitModal properties={propertyOptions}>
                                <Button size="sm">
                                  <Plus className="h-4 w-4 mr-1" />
                                  Add Unit
                                </Button>
                              </UpsertUnitModal>
                            </EmptyContent>
                          )}
                        </Empty>
                      </TableCell>
                    </TableRow>
                  ) : (
                    units.map((unit) => (
                      <TableRow key={unit.id} className="group">
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{unit.name}</span>
                              <UpsertUnitModal
                                properties={propertyOptions}
                                unit={{
                                  id: unit.id,
                                  name: unit.name,
                                  rentAmount: unit.rentAmount,
                                  propertyId: unit.propertyId,
                                }}
                              >
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-4 w-4 p-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                                >
                                  <Pencil className="h-3 w-3" />
                                  <span className="sr-only">Edit unit</span>
                                </Button>
                              </UpsertUnitModal>
                            </div>
                            <div className="text-sm italic text-muted-foreground">
                              <Button
                                className="px-0 h-auto p-0"
                                asChild
                                variant={"link"}
                              >
                                <Link
                                  href={{
                                    pathname: "/properties",
                                    query: {
                                      q: unit.property,
                                    },
                                  }}
                                  className="italic text-muted-foreground hover:text-primary"
                                >
                                  {unit.property}
                                </Link>
                              </Button>
                              <p className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                                in {unit.propertyLocation}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {unit.tenancyId && unit.tenantName ? (
                            <div className="flex flex-col w-min items-start">
                              <Button className="px-0" asChild variant={"link"}>
                                <Link
                                  href={`/tenants?q=${encodeURIComponent(
                                    unit.tenantName
                                  )}`}
                                >
                                  {unit.tenantName}
                                </Link>
                              </Button>

                              <EndTenancyModal
                                tenancyId={unit.tenancyId}
                                tenantName={unit.tenantName}
                                unitName={unit.name}
                                propertyName={unit.property}
                              >
                                <Button
                                  className="text-muted-foreground border border-destructive/40"
                                  variant="ghost"
                                  size="sm"
                                >
                                  <UserMinus className="h-3 w-3 mr-1" />
                                  Remove Tenant
                                </Button>
                              </EndTenancyModal>
                            </div>
                          ) : (
                            <div className="text-muted-foreground flex flex-col gap-2 w-min">
                              <div className="flex items-center gap-1">
                                <Users className="h-3 w-3" />
                                No tenant
                              </div>
                              <UpsertTenantModal
                                units={[
                                  {
                                    id: unit.id,
                                    label: unit.name + "-" + unit.property,
                                  },
                                ]}
                              >
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-xs"
                                >
                                  <Plus className="h-3 w-3 mr-1" />
                                  Add Tenant
                                </Button>
                              </UpsertTenantModal>
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <p className="font-medium">
                            {formatCurrency(unit.rentAmount, "Ksh")}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            monthly
                          </p>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <ActionButton
                              action={deleteUnit.bind(null, {
                                id: Number(unit.id),
                              })}
                              requireAreYouSure
                              areYouSureDescription="This will delete the unit if it has no related active records."
                              yesText="Yes, delete"
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                              <span className="sr-only">Delete unit</span>
                            </ActionButton>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
          {pagination && (
            <div className="mt-6 border-t pt-4">
              <Pagination
                {...pagination}
                existingSearchParams={awaitedSearchParams}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
