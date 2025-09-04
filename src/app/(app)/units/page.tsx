"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  MoreHorizontal,
  PlusCircle,
  Upload,
  Search,
  Filter,
  Building2,
  DollarSign,
  Users,
  CheckCircle,
  AlertCircle,
  MapPin,
  Eye,
  Edit,
  Trash2,
  UserPlus,
  Home,
  Bed,
  Bath,
  Square,
} from "lucide-react";

// Enhanced dummy data for units - replace with your actual data fetching logic
const units = [
  {
    id: "unit_1",
    name: "APT 101",
    property: "Greenwood Heights",
    propertyLocation: "123 Oak Street, Springfield",
    rentAmount: 1200,
    bedrooms: 2,
    bathrooms: 1,
    sqft: 850,
    status: "occupied",
    tenant: {
      name: "Alice Johnson",
      email: "alice.johnson@email.com",
      phone: "+1 (555) 123-4567",
      leaseEnd: "2024-12-31",
    },
    lastInspection: "2024-08-15",
    nextMaintenance: "2024-10-15",
  },
  {
    id: "unit_2",
    name: "UNIT 2B",
    property: "Lakeside Manor",
    propertyLocation: "456 Lakeside Drive, Springfield",
    rentAmount: 1500,
    bedrooms: 3,
    bathrooms: 2,
    sqft: 1200,
    status: "occupied",
    tenant: {
      name: "Bob Williams",
      email: "bob.williams@email.com",
      phone: "+1 (555) 987-6543",
      leaseEnd: "2025-06-30",
    },
    lastInspection: "2024-07-20",
    nextMaintenance: "2024-11-20",
  },
  {
    id: "unit_3",
    name: "APT 205",
    property: "Greenwood Heights",
    propertyLocation: "123 Oak Street, Springfield",
    rentAmount: 1100,
    bedrooms: 1,
    bathrooms: 1,
    sqft: 650,
    status: "occupied",
    tenant: {
      name: "Charlie Brown",
      email: "charlie.brown@email.com",
      phone: "+1 (555) 234-5678",
      leaseEnd: "2025-03-15",
    },
    lastInspection: "2024-08-01",
    nextMaintenance: "2024-12-01",
  },
  {
    id: "unit_4",
    name: "LOFT 3C",
    property: "Downtown Lofts",
    propertyLocation: "789 Main Street, Downtown",
    rentAmount: 1800,
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1100,
    status: "vacant",
    tenant: null,
    lastInspection: "2024-08-28",
    nextMaintenance: "2024-09-15",
  },
  {
    id: "unit_5",
    name: "APT 401",
    property: "Sunset Plaza",
    propertyLocation: "321 Sunset Boulevard, West Side",
    rentAmount: 1350,
    bedrooms: 2,
    bathrooms: 1.5,
    sqft: 950,
    status: "occupied",
    tenant: {
      name: "Eva Rodriguez",
      email: "eva.rodriguez@email.com",
      phone: "+1 (555) 345-6789",
      leaseEnd: "2025-08-31",
    },
    lastInspection: "2024-06-15",
    nextMaintenance: "2024-10-30",
  },
  {
    id: "unit_6",
    name: "HOUSE 12",
    property: "Riverdale Commons",
    propertyLocation: "654 River Road, Riverdale",
    rentAmount: 2200,
    bedrooms: 4,
    bathrooms: 3,
    sqft: 1800,
    status: "maintenance",
    tenant: null,
    lastInspection: "2024-08-30",
    nextMaintenance: "2024-09-05",
  },
  {
    id: "unit_7",
    name: "UNIT 8B",
    property: "Metropolitan Heights",
    propertyLocation: "987 Metro Avenue, Uptown",
    rentAmount: 1600,
    bedrooms: 3,
    bathrooms: 2,
    sqft: 1250,
    status: "occupied",
    tenant: {
      name: "Grace Chen",
      email: "grace.chen@email.com",
      phone: "+1 (555) 567-8901",
      leaseEnd: "2025-09-30",
    },
    lastInspection: "2024-09-01",
    nextMaintenance: "2025-01-01",
  },
  {
    id: "unit_8",
    name: "APT 301",
    property: "Garden View",
    propertyLocation: "147 Garden Lane, Midtown",
    rentAmount: 1250,
    bedrooms: 2,
    bathrooms: 1,
    sqft: 800,
    status: "vacant",
    tenant: null,
    lastInspection: "2024-08-25",
    nextMaintenance: "2024-09-10",
  },
];

// Helper functions
const getStatusBadge = (status: string) => {
  switch (status) {
    case "occupied":
      return (
        <Badge
          variant="secondary"
          className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
        >
          <CheckCircle className="w-3 h-3 mr-1" />
          Occupied
        </Badge>
      );
    case "vacant":
      return (
        <Badge
          variant="outline"
          className="border-blue-500 text-blue-600 dark:text-blue-400"
        >
          <Home className="w-3 h-3 mr-1" />
          Vacant
        </Badge>
      );
    case "maintenance":
      return (
        <Badge
          variant="outline"
          className="border-yellow-500 text-yellow-600 dark:text-yellow-400"
        >
          <AlertCircle className="w-3 h-3 mr-1" />
          Maintenance
        </Badge>
      );
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

export default function UnitsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [propertyFilter, setPropertyFilter] = useState("all");

  // Get unique properties for filter
  const properties = Array.from(new Set(units.map((unit) => unit.property)));

  // Filter units based on search, status, and property
  const filteredUnits = units.filter((unit) => {
    const matchesSearch =
      unit.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      unit.property.toLowerCase().includes(searchQuery.toLowerCase()) ||
      unit.propertyLocation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (unit.tenant?.name.toLowerCase().includes(searchQuery.toLowerCase()) ??
        false);

    const matchesStatus =
      statusFilter === "all" || unit.status === statusFilter;
    const matchesProperty =
      propertyFilter === "all" || unit.property === propertyFilter;

    return matchesSearch && matchesStatus && matchesProperty;
  });

  // Calculate statistics
  const totalUnits = units.length;
  const occupiedUnits = units.filter((u) => u.status === "occupied").length;
  const vacantUnits = units.filter((u) => u.status === "vacant").length;
  const maintenanceUnits = units.filter(
    (u) => u.status === "maintenance"
  ).length;
  const totalRent = units
    .filter((u) => u.status === "occupied")
    .reduce((sum, u) => sum + u.rentAmount, 0);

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
          <Button className="gap-2">
            <PlusCircle className="h-4 w-4" />
            Add Unit
          </Button>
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
              Across {properties.length} properties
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
              {totalRent.toLocaleString("en-US", {
                style: "currency",
                currency: "USD",
              })}
            </div>
            <p className="text-xs text-muted-foreground">From occupied units</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter Section */}
      <Card>
        <CardHeader>
          <CardTitle>Units Directory</CardTitle>
          <CardDescription>Search and filter your rental units</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search units, properties, or tenants..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="occupied">Occupied</SelectItem>
                <SelectItem value="vacant">Vacant</SelectItem>
                <SelectItem value="maintenance">Maintenance</SelectItem>
              </SelectContent>
            </Select>
            <Select value={propertyFilter} onValueChange={setPropertyFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <Building2 className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Property" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Properties</SelectItem>
                {properties.map((property) => (
                  <SelectItem key={property} value={property}>
                    {property}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Results Count */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">
              Showing {filteredUnits.length} of {totalUnits} units
            </p>
            {maintenanceUnits > 0 && (
              <Badge
                variant="outline"
                className="border-yellow-500 text-yellow-600"
              >
                {maintenanceUnits} units need maintenance
              </Badge>
            )}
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
                    <TableHead>Status</TableHead>
                    <TableHead>Details</TableHead>
                    <TableHead className="text-right">Rent</TableHead>
                    <TableHead className="text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUnits.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <div className="flex flex-col items-center gap-2">
                          <Building2 className="h-8 w-8 text-muted-foreground" />
                          <p className="text-muted-foreground">
                            No units found
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredUnits.map((unit) => (
                      <TableRow key={unit.id} className="group">
                        <TableCell>
                          <div className="space-y-1">
                            <Link
                              href={`/units/${unit.id}` as any}
                              className="font-medium hover:underline block"
                            >
                              {unit.name}
                            </Link>
                            <p className="text-sm text-muted-foreground">
                              ID: {unit.id}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <p className="font-medium">{unit.property}</p>
                            <p className="text-sm text-muted-foreground flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {unit.propertyLocation}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          {unit.tenant ? (
                            <div className="space-y-1">
                              <Link
                                href={
                                  `/tenants/${unit.tenant.name
                                    .toLowerCase()
                                    .replace(" ", "-")}` as any
                                }
                                className="font-medium hover:underline block"
                              >
                                {unit.tenant.name}
                              </Link>
                              <p className="text-xs text-muted-foreground">
                                Lease ends:{" "}
                                {new Date(
                                  unit.tenant.leaseEnd
                                ).toLocaleDateString()}
                              </p>
                            </div>
                          ) : (
                            <div className="text-muted-foreground flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              No tenant
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            {getStatusBadge(unit.status)}
                            {unit.status === "maintenance" && (
                              <p className="text-xs text-yellow-600">
                                Next:{" "}
                                {new Date(
                                  unit.nextMaintenance
                                ).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center gap-3 text-sm">
                              <span className="flex items-center gap-1">
                                <Bed className="h-3 w-3" />
                                {unit.bedrooms}
                              </span>
                              <span className="flex items-center gap-1">
                                <Bath className="h-3 w-3" />
                                {unit.bathrooms}
                              </span>
                              <span className="flex items-center gap-1">
                                <Square className="h-3 w-3" />
                                {unit.sqft} sqft
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              Inspected:{" "}
                              {new Date(
                                unit.lastInspection
                              ).toLocaleDateString()}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <p className="font-medium">
                            {unit.rentAmount.toLocaleString("en-US", {
                              style: "currency",
                              currency: "USD",
                            })}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            monthly
                          </p>
                        </TableCell>
                        <TableCell className="text-center">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="gap-2">
                                <Eye className="h-4 w-4" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem className="gap-2">
                                <Edit className="h-4 w-4" />
                                Edit Unit
                              </DropdownMenuItem>
                              {!unit.tenant && unit.status === "vacant" && (
                                <DropdownMenuItem className="gap-2">
                                  <UserPlus className="h-4 w-4" />
                                  Assign Tenant
                                </DropdownMenuItem>
                              )}
                              {unit.status !== "maintenance" && (
                                <DropdownMenuItem className="gap-2">
                                  <AlertCircle className="h-4 w-4" />
                                  Schedule Maintenance
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="gap-2 text-red-600 focus:text-red-600">
                                <Trash2 className="h-4 w-4" />
                                Remove Unit
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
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
