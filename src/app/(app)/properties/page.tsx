import { ActionButton } from "@/components/ui/action-button";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { deleteProperty } from "@/features/properties/actions/delete-property";
import { ExportProperties } from "@/features/properties/components/export-properties";
import { UpsertPropertyModal } from "@/features/properties/components/upsert";
import { getProperties } from "@/features/properties/server/get-properties";
import { UpsertUnitModal } from "@/features/units/components/upsert";
import { formatCurrency } from "@/lib/format";
import { StatCard, StatsGrid } from "@/shared/components";
import { format } from "date-fns";
import {
  Building,
  Building2,
  DollarSign,
  Home,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function PropertiesPage() {
  const now = new Date();
  const currentMonthName = format(now, "LLLL"); // Full month name, e.g., "September"

  // Fetch real properties data from database
  const result = await getProperties();

  if (!result?.data?.success || !result?.data?.payload) {
    return (
      <div className="flex-1 space-y-4">
        <div className="flex flex-col items-center justify-between">
          <div className="flex items-center justify-between gap-4 w-full">
            <h1 className="text-3xl font-bold tracking-tight">Properties</h1>
            <div className="flex items-center gap-2">
              <Button variant="outline" className="hidden sm:flex">
                <Plus className=" h-4 w-4" />
                Add Unit
              </Button>
              <UpsertPropertyModal>
                <Button className="w-full sm:w-auto">
                  <Plus className=" h-4 w-4" />
                  Add Property
                </Button>
              </UpsertPropertyModal>
            </div>
          </div>
        </div>
        <Card>
          <CardContent className="py-8">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Building />
                </EmptyMedia>
                <EmptyTitle>
                  {result?.data?.success
                    ? "No properties found"
                    : "Error loading properties"}
                </EmptyTitle>
                <EmptyDescription>
                  {result?.data?.success
                    ? "Get started by adding your first property."
                    : result?.data?.message || "Failed to load properties"}
                </EmptyDescription>
              </EmptyHeader>
              {result?.data?.success && (
                <EmptyContent>
                  <UpsertPropertyModal>
                    <Button>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Property
                    </Button>
                  </UpsertPropertyModal>
                </EmptyContent>
              )}
            </Empty>
          </CardContent>
        </Card>
      </div>
    );
  }

  const properties = result.data.payload;

  // Calculate stats from the real data with included units and tenancies
  const totalProperties = properties.length;

  // Calculate total units across all properties
  const totalUnits = properties.reduce(
    (sum, property) => sum + property.totalUnits,
    0
  );

  // Calculate occupied units (units with active tenancies)
  const occupiedUnits = properties.reduce((sum, property) => {
    return sum + property.activeTenancies;
  }, 0);

  // Calculate vacancy rate
  const vacancyRate =
    totalUnits > 0
      ? Math.round(((totalUnits - occupiedUnits) / totalUnits) * 100)
      : 0;

  const monthlyRevenue = properties.reduce((sum, property) => {
    return sum + property.monthlyRevenue;
  }, 0);

  return (
    <div className="flex-1 space-y-4">
      <div className="flex flex-col items-center justify-between">
        <div className="flex items-center justify-between gap-4 w-full">
          <h1 className="text-3xl font-bold tracking-tight">Properties</h1>
          <div className="flex items-center gap-2">
            <UpsertUnitModal
              properties={properties.map((p) => ({ id: p.id, name: p.name }))}
            >
              <Button className="hidden sm:flex" variant="outline">
                <Plus className=" h-4 w-4" />
                Add Unit
              </Button>
            </UpsertUnitModal>
            <UpsertPropertyModal>
              <Button>
                <Plus className="h-4 w-4" />
                Add Property
              </Button>
            </UpsertPropertyModal>
          </div>
        </div>
        <p className="hidden md:block text-muted-foreground mt-1 w-full">
          Manage your rental properties
        </p>
      </div>

      {/* Summary Cards */}
      <StatsGrid>
        <StatCard
          title="Total Properties"
          value={totalProperties}
          description="Active portfolio properties"
          icon={Building}
        />
        <StatCard
          title="Total Units"
          value={totalUnits}
          description={`${occupiedUnits} occupied, ${
            totalUnits - occupiedUnits
          } vacant`}
          icon={Home}
        />
        <StatCard
          title="Vacancy Rate"
          value={`${vacancyRate}%`}
          description={`${totalUnits - occupiedUnits} vacant units`}
          icon={Users}
        />
        <StatCard
          title={`${currentMonthName} Revenue`}
          value={formatCurrency(monthlyRevenue, "Ksh")}
          description="Rent collected this month"
          icon={DollarSign}
        />
      </StatsGrid>

      {/* Properties Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Properties ({totalProperties})</CardTitle>
              <CardDescription>
                Overview of your property portfolio
              </CardDescription>
            </div>
            <ExportProperties
              visibleData={properties.map((p) => ({
                "Property ID": p.id,
                "Property Name": p.name,
                Location: p.location,
                "Total Units": p.totalUnits,
                "Occupied Units": p.activeTenancies,
                "Vacant Units": p.totalUnits - p.activeTenancies,
                "Occupancy Rate": `${
                  p.totalUnits > 0
                    ? Math.round((p.activeTenancies / p.totalUnits) * 100)
                    : 0
                }%`,
                "Monthly Revenue (Ksh)": p.monthlyRevenue.toFixed(2),
                "Created At": new Date().toISOString().split("T")[0], // Placeholder since createdAt not in page data
              }))}
            />
          </div>
        </CardHeader>
        <CardContent>
          {properties.length === 0 ? (
            <div className="py-8">
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Building />
                  </EmptyMedia>
                  <EmptyTitle>No properties found</EmptyTitle>
                  <EmptyDescription>
                    Get started by adding your first property.
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <UpsertPropertyModal>
                    <Button>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Property
                    </Button>
                  </UpsertPropertyModal>
                </EmptyContent>
              </Empty>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Property</TableHead>
                    <TableHead>Units</TableHead>
                    <TableHead>Occupancy</TableHead>
                    <TableHead>{format(now, "LLL")}. Revenue</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {properties.map((property) => {
                    const propertyUnits = property.totalUnits;
                    const occupiedPropertyUnits = property.activeTenancies;
                    const occupancyRate =
                      propertyUnits > 0
                        ? Math.round(
                            (occupiedPropertyUnits / propertyUnits) * 100
                          )
                        : 0;

                    return (
                      <TableRow key={property.id}>
                        <TableCell className="font-medium">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center">
                              <Building2 className="mr-2 h-4 w-4" />
                              <p>{property.name}</p>
                            </div>
                            <div className="flex items-center text-sm italic text-muted-foreground">
                              <MapPin className="mr-1 h-3 w-3" />
                              {property.location}
                            </div>
                            <div className="hidden">
                              {formatCurrency(property.monthlyRevenue, "Ksh")}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Button className="px-0" asChild variant={"link"}>
                            <Link href={`/units?property=${property.id}`}>
                              <div className="text-sm font-medium">
                                {propertyUnits}
                              </div>
                              <div className="text-xs">
                                {propertyUnits === 1 ? "unit" : "units"}
                              </div>
                            </Link>
                          </Button>
                        </TableCell>
                        <TableCell>
                          <Button className="px-0" asChild variant={"link"}>
                            <Link
                              href={{
                                pathname: "/tenants",
                                query: {
                                  q: property.name,
                                },
                              }}
                              className="flex flex-col items-start"
                            >
                              <div className="text-sm font-medium">
                                {occupancyRate}%
                              </div>
                              <div className="text-xs italic">
                                {occupiedPropertyUnits} occupied
                              </div>
                            </Link>
                          </Button>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {formatCurrency(property.monthlyRevenue, "Ksh")}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1 sm:gap-2">
                            <UpsertPropertyModal property={property}>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0 sm:h-8 sm:w-8"
                              >
                                <Pencil className="h-4 w-4" />
                                <span className="sr-only">Edit property</span>
                              </Button>
                            </UpsertPropertyModal>
                            <ActionButton
                              action={deleteProperty.bind(null, {
                                id: property.id,
                              })}
                              requireAreYouSure
                              areYouSureDescription="This will delete the property if it has no units."
                              yesText="Yes, delete"
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0 text-destructive hover:text-destructive sm:h-8 sm:w-8"
                            >
                              <Trash2 className="h-4 w-4" />
                              <span className="sr-only">Delete property</span>
                            </ActionButton>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
