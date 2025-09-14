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
import { UpsertTenantModal } from "@/features/tenants/components/upsert";
import { deleteUnit } from "@/features/units/actions/delete-unit";
import { UpsertUnitModal } from "@/features/units/components/upsert";
import { loadUnitsSearchParams } from "@/features/units/search-params";
import { getUnits } from "@/features/units/server/get-units";
import { formatCurrency } from "@/lib/format";
import {
  Building2,
  CheckCircle,
  DollarSign,
  Home,
  Pencil,
  PlusCircle,
  Search,
  Trash2,
  Upload,
  UserMinus,
  Users,
} from "lucide-react";
import endTenancy from "@/features/tenants/actions/end-tenancy";

// TODO: implement pagination, anr rent editing, and proper filtering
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
      tenancyId:u.tenancies[0]?.id??null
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
            <div className="relative flex-1">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                className="pl-8 flex-1"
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
                    <TableHead>Unit & Property</TableHead>
                    <TableHead>Tenant</TableHead>
                    <TableHead className="text-right">Rent</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {units.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8">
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
                                  href={`/tenants?search=${encodeURIComponent(
                                    unit.tenantName
                                  )}`}
                                  className="block underline decoration-dotted underline-offset-4 text-foreground hover:text-primary transition-colors"
                                >
                                  {unit.tenantName}
                                </Link>
                              </Button>

                              <ActionButton
                                className="text-muted-foreground border border-destructive/40"
                                variant="ghost"
                                size="sm"
                                requireAreYouSure
                                areYouSureDescription="The tenant will be removed from this unit."
                                action={endTenancy.bind(null, {
                                  tenancyId: unit.tenancyId,
                                })}
                                yesText="Yes, remove"
                              
                              >
                                <UserMinus className="h-3 w-3 mr-1" />
                                Remove Tenant
                              </ActionButton>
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
                                  <PlusCircle className="h-3 w-3 mr-1" />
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
        </CardContent>
      </Card>
    </div>
  );
}
