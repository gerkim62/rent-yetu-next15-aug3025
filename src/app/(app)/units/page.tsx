import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UpsertUnitModal } from "@/features/units/components/upsert";
import { loadUnitsSearchParams } from "@/features/units/search-params";
import { deleteUnit } from "@/features/units/server/delete-unit";
import { getUnits } from "@/features/units/server/get-units";
import { formatCurrency } from "@/lib/format";
import {
  Building2,
  CheckCircle,
  DollarSign,
  Home,
  MapPin,
  Pencil,
  PlusCircle,
  Search,
  Trash2,
  Upload,
  Users,
} from "lucide-react";

export default async function UnitsPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  // Parse search params like properties page does
  const filters = loadUnitsSearchParams(searchParams);

  // Fetch units and property options
  // TODO: implement pagination
  const unitsResult = await getUnits({ ...filters, page: 1, limit: 100 });
  const propertyOptions = unitsResult?.data?.success
    ? unitsResult.data.properties.map((p) => ({
        id: p.id,
        name: p.name,
        location: p.location ?? undefined,
      }))
    : [];

  if (!unitsResult?.data?.success || !unitsResult?.data?.payload) {
    return (
      <div className="flex-1 space-y-4 p-4 pt-6 md:p-8">
        <div className="flex items-center justify-between space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">Units</h2>
          <div className="flex items-center space-x-2">
            <UpsertUnitModal properties={propertyOptions}>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Unit
              </Button>
            </UpsertUnitModal>
          </div>
        </div>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-8">
            <Building2 className="mb-4 h-12 w-12 text-muted-foreground" />
            <h3 className="mb-2 text-lg font-semibold">
              {unitsResult?.data?.success
                ? "No units found"
                : "Error loading units"}
            </h3>
            <p className="text-muted-foreground">
              {unitsResult?.data?.success
                ? "Get started by adding your first unit."
                : unitsResult?.data?.message || "Failed to load units"}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const units = unitsResult.data.payload.map((u: any) => {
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
    };
  });

  // Calculate statistics from real data
  const totalUnits = units.length;
  const occupiedUnits = units.filter((u) => u.tenantId).length;
  const vacantUnits = totalUnits - occupiedUnits;
  const totalRent = units
    .filter((u) => u.tenantId)
    .reduce((sum, u) => sum + (u.rentAmount || 0), 0);

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Units</h1>
          <p className="text-muted-foreground mt-1">
            Manage your rental units and properties
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="gap-2">
            <Upload className="h-4 w-4" />
            Export
          </Button>
          <UpsertUnitModal properties={propertyOptions}>
            <Button className="gap-2">
              <PlusCircle className="h-4 w-4" />
              Add Unit
            </Button>
          </UpsertUnitModal>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Units</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUnits}</div>
            <p className="text-xs text-muted-foreground">
              Across {propertyOptions.length} properties
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Occupied</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {occupiedUnits}
            </div>
            <p className="text-xs text-muted-foreground">
              {Math.round((occupiedUnits / totalUnits) * 100)}% occupancy
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vacant</CardTitle>
            <Home className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {vacantUnits}
            </div>
            <p className="text-xs text-muted-foreground">Ready for tenants</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Rent</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(totalRent, "Ksh")}
            </div>
            <p className="text-xs text-muted-foreground">From occupied units</p>
          </CardContent>
        </Card>
      </div>

      {/* Units Directory */}
      <Card>
        <CardHeader>
          <CardTitle>Units Directory</CardTitle>
          <CardDescription>Manage your rental units</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Search & Filters (presentational only) */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                className="pl-8"
                placeholder="Search units, tenants, properties..."
                aria-label="Search units"
              />
            </div>
            <div className="flex items-center gap-2">
              <Select>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="All properties" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All properties</SelectItem>
                  {propertyOptions.map((p) => (
                    <SelectItem key={p.id} value={String(p.id)}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Any status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any status</SelectItem>
                  <SelectItem value="occupied">Occupied</SelectItem>
                  <SelectItem value="vacant">Vacant</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="ghost">Reset</Button>
            </div>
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
                    <TableHead>Unit</TableHead>
                    <TableHead>Property</TableHead>
                    <TableHead>Tenant</TableHead>
                    <TableHead className="text-right">Rent</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {units.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8">
                        <div className="flex flex-col items-center gap-2">
                          <Building2 className="h-8 w-8 text-muted-foreground" />
                          <p className="text-muted-foreground">
                            No units found
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    units.map((unit) => (
                      <TableRow key={unit.id} className="group">
                        <TableCell>
                          <div className="space-y-1">
                            <Link
                              href={`/units/${unit.id}` as any}
                              className="font-medium hover:underline block"
                            >
                              {unit.name}
                            </Link>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <Button className="px-0" asChild variant={"link"}>
                              <Link
                                href={`/properties/${unit.propertyId}` as any}
                              >
                                {unit.property}
                              </Link>
                            </Button>
                            <p className="text-sm text-muted-foreground flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {unit.propertyLocation}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          {unit.tenantName ? (
                            <div className="space-y-1">
                              <Button className="px-0" asChild variant={"link"}>
                                <Link
                                  href={`/tenants?search=${encodeURIComponent(
                                    unit.tenantName
                                  )}`}
                                  className="block underline decoration-dotted underline-offset-4 text-foreground hover:text-primary transition-colors"
                                >
                                  {unit.tenantName}
                                </Link>
                              </Button>
                            </div>
                          ) : (
                            <div className="text-muted-foreground flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              No tenant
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
                                size="sm"
                                className="h-8 w-8 p-0"
                              >
                                <Pencil className="h-4 w-4" />
                                <span className="sr-only">Edit unit</span>
                              </Button>
                            </UpsertUnitModal>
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
        </CardContent>
      </Card>
    </div>
  );
}
