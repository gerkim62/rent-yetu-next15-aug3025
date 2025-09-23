import { Button } from "@/components/ui/button";
import { ActionButton } from "@/components/ui/action-button";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UpsertPropertyModal } from "@/features/properties/components/upsert";
import { getProperties } from "@/features/properties/server/get-properties";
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
import { deleteProperty } from "@/features/properties/actions/delete-property";
import { format } from "date-fns";
import { formatCurrency } from "@/lib/format";
import { UpsertUnitModal } from "@/features/units/components/upsert";
import { StatsGrid, StatCard } from "@/shared/components";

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
          <p className="text-muted-foreground mt-1 w-full">
            {result?.data?.success
              ? "Manage your rental properties and track performance"
              : result?.data?.message || "Failed to load properties"}
          </p>
        </div>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-8">
            <Building className="mb-4 h-12 w-12 text-muted-foreground" />
            <h3 className="mb-2 text-lg font-semibold">
              {result?.data?.success
                ? "No properties found"
                : "Error loading properties"}
            </h3>
            <p className="text-muted-foreground">
              {result?.data?.success
                ? "Get started by adding your first property."
                : result?.data?.message || "Failed to load properties"}
            </p>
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
              <Button
              className="hidden sm:flex"
              variant="outline">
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
        <p className="text-muted-foreground mt-1 w-full">
          Manage your rental properties and track performance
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
          <CardTitle>Property Portfolio</CardTitle>
          <CardDescription>
            Manage your rental properties and track performance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Property & Location</TableHead>
                  <TableHead>Units</TableHead>
                  <TableHead>Occupancy</TableHead>
                  <TableHead className="hidden sm:table-cell">
                    {format(now, "LLL")}. Revenue
                  </TableHead>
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
                          <div className="flex items-center text-sm font-medium text-green-600 sm:hidden">
                            <DollarSign className="mr-1 h-3 w-3" />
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
                      <TableCell className="hidden sm:table-cell">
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
          {properties.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8">
              <Building className="mb-4 h-12 w-12 text-muted-foreground" />
              <h3 className="mb-2 text-lg font-semibold">
                No properties found
              </h3>
              <p className="text-muted-foreground">
                Get started by adding your first property.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
