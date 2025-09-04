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
  MessageSquare,
  Search,
  Filter,
  Users,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Eye,
  Edit,
  Trash2,
} from "lucide-react";
import TenantsFilters from "@/features/tenants/components/filters";

// Enhanced dummy data for tenants - replace with your actual data fetching logic
const tenants = [
  {
    id: "tnt_1",
    name: "Alice Johnson",
    email: "alice.johnson@email.com",
    property: "Greenwood Heights",
    unit: "APT 101",
    phone: "+1 (555) 123-4567",
    balance: 250.0,
    status: "active",
    leaseEnd: "2024-12-31",
    rentAmount: 1200,
    lastPayment: "2024-08-15",
  },
  {
    id: "tnt_2",
    name: "Bob Williams",
    email: "bob.williams@email.com",
    property: "Lakeside Manor",
    unit: "UNIT 2B",
    phone: "+1 (555) 987-6543",
    balance: -50.0, // Negative balance indicates credit
    status: "active",
    leaseEnd: "2025-06-30",
    rentAmount: 1500,
    lastPayment: "2024-09-01",
  },
  {
    id: "tnt_3",
    name: "Charlie Brown",
    email: "charlie.brown@email.com",
    property: "Greenwood Heights",
    unit: "APT 205",
    phone: "+1 (555) 234-5678",
    balance: 0.0,
    status: "active",
    leaseEnd: "2025-03-15",
    rentAmount: 1100,
    lastPayment: "2024-09-01",
  },
  {
    id: "tnt_4",
    name: "Diana Miller",
    email: "diana.miller@email.com",
    property: "Downtown Lofts",
    unit: "LOFT 3C",
    phone: "+1 (555) 876-5432",
    balance: 1200.0,
    status: "overdue",
    leaseEnd: "2024-11-30",
    rentAmount: 1800,
    lastPayment: "2024-07-15",
  },
  {
    id: "tnt_5",
    name: "Eva Rodriguez",
    email: "eva.rodriguez@email.com",
    property: "Sunset Plaza",
    unit: "APT 401",
    phone: "+1 (555) 345-6789",
    balance: 0.0,
    status: "active",
    leaseEnd: "2025-08-31",
    rentAmount: 1350,
    lastPayment: "2024-09-01",
  },
  {
    id: "tnt_6",
    name: "Frank Thompson",
    email: "frank.thompson@email.com",
    property: "Riverdale Commons",
    unit: "HOUSE 12",
    phone: "+1 (555) 456-7890",
    balance: 2400.0,
    status: "overdue",
    leaseEnd: "2024-10-15",
    rentAmount: 2200,
    lastPayment: "2024-06-30",
  },
  {
    id: "tnt_7",
    name: "Grace Chen",
    email: "grace.chen@email.com",
    property: "Metropolitan Heights",
    unit: "UNIT 8B",
    phone: "+1 (555) 567-8901",
    balance: -100.0,
    status: "active",
    leaseEnd: "2025-09-30",
    rentAmount: 1600,
    lastPayment: "2024-09-02",
  },
  {
    id: "tnt_8",
    name: "Henry Davis",
    email: "henry.davis@email.com",
    property: "Garden View",
    unit: "APT 301",
    phone: "+1 (555) 678-9012",
    balance: 600.0,
    status: "pending",
    leaseEnd: "2024-12-15",
    rentAmount: 1250,
    lastPayment: "2024-08-01",
  },
];

// Helper functions
const getStatusBadge = (status: string) => {
  switch (status) {
    case "active":
      return (
        <Badge
          variant="secondary"
          className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
        >
          <CheckCircle className="w-3 h-3 mr-1" />
          Active
        </Badge>
      );
    case "overdue":
      return (
        <Badge variant="destructive">
          <AlertTriangle className="w-3 h-3 mr-1" />
          Overdue
        </Badge>
      );
    case "pending":
      return (
        <Badge
          variant="outline"
          className="border-yellow-500 text-yellow-600 dark:text-yellow-400"
        >
          <Calendar className="w-3 h-3 mr-1" />
          Pending
        </Badge>
      );
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

const getBalanceColor = (balance: number) => {
  if (balance > 0) return "text-red-600 dark:text-red-400";
  if (balance < 0) return "text-green-600 dark:text-green-400";
  return "text-gray-600 dark:text-gray-400";
};

export default function TenantsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Filter tenants based on search and status
  const filteredTenants = tenants.filter((tenant) => {
    const matchesSearch =
      tenant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tenant.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tenant.property.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tenant.unit.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || tenant.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Calculate statistics
  const totalTenants = tenants.length;
  const activeTenants = tenants.filter((t) => t.status === "active").length;
  const overdueTenants = tenants.filter((t) => t.status === "overdue").length;
  const totalOutstanding = tenants.reduce(
    (sum, t) => sum + Math.max(0, t.balance),
    0
  );

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tenants</h1>
          <p className="text-muted-foreground mt-1">
            Manage your tenants and rental information
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="gap-2">
            <Upload className="h-4 w-4" />
            Export
          </Button>
          <Button className="gap-2">
            <PlusCircle className="h-4 w-4" />
            Add Tenant
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tenants</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTenants}</div>
            <p className="text-xs text-muted-foreground">
              {activeTenants} active
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Tenants
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {activeTenants}
            </div>
            <p className="text-xs text-muted-foreground">
              {Math.round((activeTenants / totalTenants) * 100)}% of total
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {overdueTenants}
            </div>
            <p className="text-xs text-muted-foreground">Require attention</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outstanding</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {totalOutstanding.toLocaleString("en-US", {
                style: "currency",
                currency: "USD",
              })}
            </div>
            <p className="text-xs text-muted-foreground">Total owed</p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter Section */}
      <Card>
        <CardHeader>
          <CardTitle>Tenant Directory</CardTitle>
          <CardDescription>Search and filter your tenants</CardDescription>
        </CardHeader>
        <CardContent>
          <TenantsFilters />

          {/* Results Count */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">
              Showing {filteredTenants.length} of {totalTenants} tenants
            </p>
          </div>

          {/* Tenants Table */}
          <div className="rounded-md border">
            <div className="w-full overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tenant</TableHead>
                    <TableHead>Property & Unit</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                    <TableHead className="text-right">Rent</TableHead>
                    <TableHead className="text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTenants.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <div className="flex flex-col items-center gap-2">
                          <Users className="h-8 w-8 text-muted-foreground" />
                          <p className="text-muted-foreground">
                            No tenants found
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredTenants.map((tenant) => (
                      <TableRow key={tenant.id} className="group">
                        <TableCell>
                          <div className="space-y-1">
                            <Link
                              href={`/tenants/${tenant.id}` as any}
                              className="font-medium hover:underline block"
                            >
                              {tenant.name}
                            </Link>
                            <p className="text-sm text-muted-foreground flex items-center gap-1">
                              <Mail className="h-3 w-3" />
                              {tenant.email}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <p className="font-medium flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {tenant.property}
                            </p>
                            <Badge variant="outline" className="text-xs">
                              {tenant.unit}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <p className="text-sm flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              {tenant.phone}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Last payment:{" "}
                              {new Date(
                                tenant.lastPayment
                              ).toLocaleDateString()}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            {getStatusBadge(tenant.status)}
                            <p className="text-xs text-muted-foreground">
                              Lease ends:{" "}
                              {new Date(tenant.leaseEnd).toLocaleDateString()}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div
                            className={`font-medium ${getBalanceColor(
                              tenant.balance
                            )}`}
                          >
                            {tenant.balance.toLocaleString("en-US", {
                              style: "currency",
                              currency: "USD",
                            })}
                          </div>
                          {tenant.balance > 0 && (
                            <p className="text-xs text-muted-foreground">
                              overdue
                            </p>
                          )}
                          {tenant.balance < 0 && (
                            <p className="text-xs text-muted-foreground">
                              credit
                            </p>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <p className="font-medium">
                            {tenant.rentAmount.toLocaleString("en-US", {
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
                                Edit Tenant
                              </DropdownMenuItem>
                              <DropdownMenuItem className="gap-2">
                                <MessageSquare className="h-4 w-4" />
                                Send Message
                              </DropdownMenuItem>
                              <DropdownMenuItem className="gap-2">
                                <Mail className="h-4 w-4" />
                                Send Email
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="gap-2 text-red-600 focus:text-red-600">
                                <Trash2 className="h-4 w-4" />
                                Remove Tenant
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
