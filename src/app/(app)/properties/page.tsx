"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Badge } from "@/components/ui/badge";
import {
  MoreHorizontal,
  Plus,
  PlusCircle,
  Upload,
  Search,
  Filter,
  Building,
  Home,
  Users,
  MapPin,
  DollarSign,
  TrendingUp,
  Eye,
  Edit,
  Settings,
  Trash2,
  Building2,
} from "lucide-react";
import Link from "next/link";
import { UpsertPropertyModal } from "@/features/properties/components/upsert";

// Enhanced dummy data for properties - replace with your actual data fetching logic
const properties = [
  {
    id: "1",
    name: "Sunset Apartments",
    location: "123 Main Street, Downtown",
    city: "Springfield",
    state: "IL",
    units: 24,
    occupiedUnits: 21,
    vacancies: 3,
    rentRange: "$1,200 - $2,500",
    avgRent: 1850,
    type: "Apartment Complex",
    yearBuilt: 2015,
    totalSqft: 48000,
    amenities: ["Pool", "Gym", "Parking"],
    status: "Active",
    monthlyRevenue: 38850,
    occupancyRate: 87.5,
  },
  {
    id: "2",
    name: "Green Valley Condos",
    location: "456 Oak Avenue, Suburbs",
    city: "Springfield",
    state: "IL",
    units: 18,
    occupiedUnits: 18,
    vacancies: 0,
    rentRange: "$1,800 - $3,200",
    avgRent: 2500,
    type: "Condominium",
    yearBuilt: 2018,
    totalSqft: 36000,
    amenities: ["Gym", "Parking", "Garden"],
    status: "Active",
    monthlyRevenue: 45000,
    occupancyRate: 100,
  },
  {
    id: "3",
    name: "Downtown Lofts",
    location: "789 Broadway, City Center",
    city: "Springfield",
    state: "IL",
    units: 12,
    occupiedUnits: 10,
    vacancies: 2,
    rentRange: "$2,000 - $4,000",
    avgRent: 3000,
    type: "Loft",
    yearBuilt: 2020,
    totalSqft: 24000,
    amenities: ["Pool", "Gym", "Parking", "Rooftop"],
    status: "Active",
    monthlyRevenue: 30000,
    occupancyRate: 83.3,
  },
  {
    id: "4",
    name: "Riverside Homes",
    location: "321 River Road, Waterfront",
    city: "Springfield",
    state: "IL",
    units: 8,
    occupiedUnits: 7,
    vacancies: 1,
    rentRange: "$2,500 - $3,500",
    avgRent: 3000,
    type: "Single Family",
    yearBuilt: 2012,
    totalSqft: 16000,
    amenities: ["Parking", "Garden"],
    status: "Active",
    monthlyRevenue: 21000,
    occupancyRate: 87.5,
  },
  {
    id: "5",
    name: "Metro Square",
    location: "555 Business District, Downtown",
    city: "Springfield",
    state: "IL",
    units: 30,
    occupiedUnits: 25,
    vacancies: 5,
    rentRange: "$1,500 - $2,800",
    avgRent: 2150,
    type: "Apartment Complex",
    yearBuilt: 2010,
    totalSqft: 60000,
    amenities: ["Pool", "Gym", "Parking", "Laundry"],
    status: "Active",
    monthlyRevenue: 53750,
    occupancyRate: 83.3,
  },
];

// Calculate totals
const totalProperties = properties.length;
const totalUnits = properties.reduce(
  (sum, property) => sum + property.units,
  0
);
const totalVacancies = properties.reduce(
  (sum, property) => sum + property.vacancies,
  0
);
const totalRevenue = properties.reduce(
  (sum, property) => sum + property.monthlyRevenue,
  0
);
const averageOccupancy =
  properties.reduce((sum, property) => sum + property.occupancyRate, 0) /
  properties.length;

// Status color mapping
const getVacancyColor = (vacancies: number) => {
  if (vacancies === 0)
    return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
  if (vacancies <= 2)
    return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
  return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
};

export default function PropertiesPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  // Filter properties based on search and filters
  const filteredProperties = properties.filter((property) => {
    const matchesSearch =
      property.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.city.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = typeFilter === "all" || property.type === typeFilter;

    return matchesSearch && matchesType;
  });

  return (
    <div className="flex-1 space-y-4 p-4 pt-6 md:p-8">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Properties</h2>
        <div className="flex items-center space-x-2">
          <Button variant="outline">
            <Plus className="mr-2 h-4 w-4" />
            Add Unit
          </Button>
          <UpsertPropertyModal>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Property
            </Button>
          </UpsertPropertyModal>
    
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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
              Rental units managed
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vacancy Rate</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {((totalVacancies / totalUnits) * 100).toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">
              {totalVacancies} vacant units
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Monthly Revenue
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${totalRevenue.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {averageOccupancy.toFixed(1)}% avg occupancy
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Property Portfolio</CardTitle>
          <CardDescription>
            Manage your rental properties and track performance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search properties..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[160px]">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Property Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="Apartment Complex">
                    Apartment Complex
                  </SelectItem>
                  <SelectItem value="Condominium">Condominium</SelectItem>
                  <SelectItem value="Single Family">Single Family</SelectItem>
                  <SelectItem value="Loft">Loft</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Properties Table */}
      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Property</TableHead>
                <TableHead>Type & Location</TableHead>
                <TableHead>Units</TableHead>
                <TableHead>Occupancy</TableHead>
                <TableHead>Revenue</TableHead>
                <TableHead>Rent Range</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProperties.map((property) => (
                <TableRow key={property.id}>
                  <TableCell className="font-medium">
                    <div className="space-y-1">
                      <div className="flex items-center">
                        <Building2 className="mr-2 h-4 w-4" />
                        <Link
                          href={`/property/${property.id}` as any}
                          className="font-semibold text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          {property.name}
                        </Link>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Built in {property.yearBuilt}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <Badge variant="outline" className="text-xs">
                        {property.type}
                      </Badge>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <MapPin className="mr-1 h-3 w-3" />
                        {property.location}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="font-semibold">
                        {property.units} total
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {property.occupiedUnits} occupied
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="font-semibold">
                        {property.occupancyRate.toFixed(1)}%
                      </div>
                      <Badge
                        variant="secondary"
                        className={getVacancyColor(property.vacancies)}
                      >
                        {property.vacancies} vacant
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="font-mono font-semibold">
                        ${property.monthlyRevenue.toLocaleString()}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        ${property.avgRent}/unit avg
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-mono text-sm">
                      {property.rentRange}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem asChild>
                          <Link href={`/property/${property.id}` as any}>
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit Property
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Settings className="mr-2 h-4 w-4" />
                          Manage Units
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete Property
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {filteredProperties.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8">
              <Building className="mb-4 h-12 w-12 text-muted-foreground" />
              <h3 className="mb-2 text-lg font-semibold">
                No properties found
              </h3>
              <p className="text-muted-foreground">
                {searchTerm || typeFilter !== "all"
                  ? "No properties match your current filters."
                  : "Get started by adding your first property."}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
