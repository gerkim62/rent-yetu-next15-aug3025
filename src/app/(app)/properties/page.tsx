"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal, Plus, Building, Home, Users } from "lucide-react";
import Link from "next/link";
import { UpsertPropertyModal } from "@/features/properties/components/upsert";

// Hardcoded properties data
const properties = [
  {
    id: "1",
    name: "Sunset Apartments",
    location: "123 Main Street, Downtown",
    units: 24,
    vacancies: 3,
    rent: "$1,200 - $2,500",
  },
  {
    id: "2",
    name: "Green Valley Condos",
    location: "456 Oak Avenue, Suburbs",
    units: 18,
    vacancies: 0,
    rent: "$1,800 - $3,200",
  },
  {
    id: "3",
    name: "Downtown Lofts",
    location: "789 Broadway, City Center",
    units: 12,
    vacancies: 2,
    rent: "$2,000 - $4,000",
  },
  {
    id: "4",
    name: "Riverside Homes",
    location: "321 River Road, Waterfront",
    units: 8,
    vacancies: 1,
    rent: "$2,500 - $3,500",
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

export default function PropertiesPage() {
  return (
    <div className="p-4 sm:p-6 space-y-4 sm:space-y-6 container mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Properties</h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Manage your rental properties and units
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <Button variant="outline" className="w-full sm:w-auto">
            <Plus className="mr-2 h-4 w-4" />
            Add Unit
          </Button>
          <UpsertPropertyModal>
            <Button className="w-full sm:w-auto">
              <Plus className="mr-2 h-4 w-4" />
              Add Property
            </Button>
          </UpsertPropertyModal>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">
              Total Properties
            </CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">
              {totalProperties}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">
              Total Units
            </CardTitle>
            <Home className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">{totalUnits}</div>
          </CardContent>
        </Card>

        <Card className="sm:col-span-2 lg:col-span-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">
              Total Vacancies
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">
              {totalVacancies}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Properties Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl">Properties</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Mobile Cards View */}
          <div className="block lg:hidden space-y-4">
            {properties.map((property) => (
              <Card key={property.id} className="p-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <Link
                        href={`/property/${property.id}` as any}
                        className="font-medium text-blue-600 hover:text-blue-800 hover:underline text-lg"
                      >
                        {property.name}
                      </Link>
                      <p className="text-sm text-muted-foreground mt-1">
                        {property.location}
                      </p>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Link href={`/property/${property.id}` as any}>
                            View Details
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem>Edit Property</DropdownMenuItem>
                        <DropdownMenuItem>Manage Units</DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600">
                          Delete Property
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Units:</span>
                      <p className="font-medium">{property.units}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Vacancies:</span>
                      <div className="mt-1">
                        <Badge
                          variant={
                            property.vacancies > 0 ? "destructive" : "secondary"
                          }
                          className="text-xs"
                        >
                          {property.vacancies}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div>
                    <span className="text-muted-foreground text-sm">
                      Rent Range:
                    </span>
                    <p className="font-medium">{property.rent}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Desktop Table View */}
          <div className="hidden lg:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Property</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Units</TableHead>
                  <TableHead>Vacancies</TableHead>
                  <TableHead>Rent Range</TableHead>
                  <TableHead className="w-[50px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {properties.map((property) => (
                  <TableRow key={property.id}>
                    <TableCell>
                      <Link
                        href={`/property/${property.id}` as any}
                        className="font-medium text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        {property.name}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {property.location}
                    </TableCell>
                    <TableCell>{property.units}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          property.vacancies > 0 ? "destructive" : "secondary"
                        }
                      >
                        {property.vacancies}
                      </Badge>
                    </TableCell>
                    <TableCell>{property.rent}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Link href={`/property/${property.id}` as any}>
                              View Details
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem>Edit Property</DropdownMenuItem>
                          <DropdownMenuItem>Manage Units</DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600">
                            Delete Property
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
