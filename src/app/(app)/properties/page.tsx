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
  PlusCircle,
  Trash2,
  Users,
} from "lucide-react";
import Link from "next/link";
import { deleteProperty } from "@/features/properties/actions/delete-property";
import { format } from "date-fns";
import { formatCurrency } from "@/lib/format";
import { UpsertUnitModal } from "@/features/units/components/upsert";

export default async function PropertiesPage() {
  const now = new Date();
  const currentMonthName = format(now, "LLLL"); // Full month name, e.g., "September"

  // Fetch real properties data from database
  const result = await getProperties();

  if (!result?.data?.success || !result?.data?.payload) {
    return (
      <div className="flex-1 space-y-4 p-2 pt-4 md:p-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between space-y-2">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Properties
          </h2>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:space-x-2">
            <Button variant="outline" className="w-full sm:w-auto">
              <Plus className="mr-2 h-4 w-4" />
              Add Unit
            </Button>
            <UpsertPropertyModal>
              <Button className="w-full sm:w-auto">
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Property
              </Button>
            </UpsertPropertyModal>
          </div>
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
    <div className="flex-1 space-y-4 p-2 pt-4 md:p-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Properties
        </h2>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:space-x-2">
          <UpsertUnitModal
            properties={properties.map((p) => ({ id: p.id, name: p.name }))}
          >
            <Button variant="outline" className="w-full sm:w-auto">
              <Plus className="mr-2 h-4 w-4" />
              Add Unit
            </Button>
          </UpsertUnitModal>
          <UpsertPropertyModal>
            <Button className="w-full sm:w-auto">
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Property
            </Button>
          </UpsertPropertyModal>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Properties
            </CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProperties}</div>
            <p className="text-xs text-muted-foreground">
              Active portfolio properties
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Units</CardTitle>
            <Home className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUnits}</div>
            <p className="text-xs text-muted-foreground">
              {occupiedUnits} occupied, {totalUnits - occupiedUnits} vacant
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vacancy Rate</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{vacancyRate}%</div>
            <p className="text-xs text-muted-foreground">
              {totalUnits - occupiedUnits} vacant units
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {currentMonthName} Revenue
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(monthlyRevenue, "Ksh")}
            </div>
            <p className="text-xs text-muted-foreground">
              Rent collected this month
            </p>
          </CardContent>
        </Card>
      </div>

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
