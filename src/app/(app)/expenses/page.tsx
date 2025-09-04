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
  DollarSign,
  Receipt,
  TrendingUp,
  TrendingDown,
  Calendar,
  Building2,
  Wrench,
  Users,
  FileText,
  Eye,
  Edit,
  Trash2,
  Download,
  AlertCircle,
} from "lucide-react";

// Enhanced dummy data for expenses - replace with your actual data fetching logic
const expenses = [
  {
    id: "exp_1",
    description: "Plumbing repair - Unit 101",
    category: "Maintenance",
    property: "Greenwood Heights",
    unit: "APT 101",
    amount: 350.0,
    date: "2024-08-25",
    vendor: "ABC Plumbing Co.",
    status: "paid",
    receipt: "receipt_001.pdf",
    paymentMethod: "Bank Transfer",
    approvedBy: "John Manager",
  },
  {
    id: "exp_2",
    description: "Monthly utilities - Building",
    category: "Utilities",
    property: "Lakeside Manor",
    unit: null,
    amount: 1250.75,
    date: "2024-08-20",
    vendor: "City Electric & Water",
    status: "paid",
    receipt: "receipt_002.pdf",
    paymentMethod: "Auto-Pay",
    approvedBy: "System",
  },
  {
    id: "exp_3",
    description: "Property management software subscription",
    category: "Software",
    property: null,
    unit: null,
    amount: 99.99,
    date: "2024-08-15",
    vendor: "PropTech Solutions",
    status: "paid",
    receipt: "receipt_003.pdf",
    paymentMethod: "Credit Card",
    approvedBy: "John Manager",
  },
  {
    id: "exp_4",
    description: "HVAC maintenance contract",
    category: "Maintenance",
    property: "Downtown Lofts",
    unit: null,
    amount: 2500.0,
    date: "2024-08-10",
    vendor: "Cool Air HVAC",
    status: "pending",
    receipt: null,
    paymentMethod: "Check",
    approvedBy: "John Manager",
  },
  {
    id: "exp_5",
    description: "Carpet cleaning - Unit 2B",
    category: "Cleaning",
    property: "Lakeside Manor",
    unit: "UNIT 2B",
    amount: 180.0,
    date: "2024-08-05",
    vendor: "Fresh Clean Services",
    status: "paid",
    receipt: "receipt_005.pdf",
    paymentMethod: "Credit Card",
    approvedBy: "Jane Assistant",
  },
  {
    id: "exp_6",
    description: "Property insurance premium",
    category: "Insurance",
    property: "All Properties",
    unit: null,
    amount: 4500.0,
    date: "2024-08-01",
    vendor: "SafeGuard Insurance",
    status: "paid",
    receipt: "receipt_006.pdf",
    paymentMethod: "Bank Transfer",
    approvedBy: "John Manager",
  },
  {
    id: "exp_7",
    description: "Landscaping services",
    category: "Maintenance",
    property: "Sunset Plaza",
    unit: null,
    amount: 320.0,
    date: "2024-07-30",
    vendor: "Green Thumb Landscaping",
    status: "paid",
    receipt: "receipt_007.pdf",
    paymentMethod: "Check",
    approvedBy: "John Manager",
  },
  {
    id: "exp_8",
    description: "Emergency locksmith - Unit 205",
    category: "Maintenance",
    property: "Greenwood Heights",
    unit: "APT 205",
    amount: 120.0,
    date: "2024-08-28",
    vendor: "24/7 Locksmith",
    status: "pending",
    receipt: null,
    paymentMethod: "Credit Card",
    approvedBy: "Jane Assistant",
  },
];

// Status color mapping
const getStatusColor = (status: string) => {
  switch (status) {
    case "paid":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
    case "pending":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
    case "overdue":
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
  }
};

// Category color mapping
const getCategoryColor = (category: string) => {
  switch (category) {
    case "Maintenance":
      return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
    case "Utilities":
      return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300";
    case "Insurance":
      return "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300";
    case "Software":
      return "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-300";
    case "Cleaning":
      return "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-300";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
  }
};

export default function ExpensesPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  // Filter expenses based on search and filters
  const filteredExpenses = expenses.filter((expense) => {
    const matchesSearch =
      expense.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      expense.vendor.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (expense.property &&
        expense.property.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (expense.unit &&
        expense.unit.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus =
      statusFilter === "all" || expense.status === statusFilter;
    const matchesCategory =
      categoryFilter === "all" || expense.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  // Calculate summary statistics
  const totalExpenses = expenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  );
  const paidExpenses = expenses
    .filter((e) => e.status === "paid")
    .reduce((sum, expense) => sum + expense.amount, 0);
  const pendingExpenses = expenses
    .filter((e) => e.status === "pending")
    .reduce((sum, expense) => sum + expense.amount, 0);
  const monthlyExpenses = expenses
    .filter((e) => {
      const expenseDate = new Date(e.date);
      const currentMonth = new Date().getMonth();
      return expenseDate.getMonth() === currentMonth;
    })
    .reduce((sum, expense) => sum + expense.amount, 0);

  return (
    <div className="flex-1 space-y-4 p-4 pt-6 md:p-8">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Expenses</h2>
        <div className="flex items-center space-x-2">
          <Button asChild>
            <Link href="/expenses/new">
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Expense
            </Link>
          </Button>
          <Button variant="outline">
            <Upload className="mr-2 h-4 w-4" />
            Import
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Expenses
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${totalExpenses.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              +12.1% from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Paid This Month
            </CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${paidExpenses.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {expenses.filter((e) => e.status === "paid").length} transactions
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Pending Payments
            </CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${pendingExpenses.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {expenses.filter((e) => e.status === "pending").length} pending
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${monthlyExpenses.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Current month total</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Expense Management</CardTitle>
          <CardDescription>
            Track and manage all property-related expenses
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search expenses..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[130px]">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                </SelectContent>
              </Select>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="Maintenance">Maintenance</SelectItem>
                  <SelectItem value="Utilities">Utilities</SelectItem>
                  <SelectItem value="Insurance">Insurance</SelectItem>
                  <SelectItem value="Software">Software</SelectItem>
                  <SelectItem value="Cleaning">Cleaning</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Expenses Table */}
      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Description</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Property/Unit</TableHead>
                <TableHead>Vendor</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredExpenses.map((expense) => (
                <TableRow key={expense.id}>
                  <TableCell className="font-medium">
                    <div className="max-w-[200px]">
                      <p className="font-semibold truncate">
                        {expense.description}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        ID: {expense.id}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={getCategoryColor(expense.category)}
                    >
                      {expense.category}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      {expense.property && (
                        <div className="flex items-center text-sm">
                          <Building2 className="mr-1 h-3 w-3" />
                          {expense.property}
                        </div>
                      )}
                      {expense.unit && (
                        <div className="flex items-center text-sm text-muted-foreground">
                          <span className="mr-1">Unit:</span>
                          {expense.unit}
                        </div>
                      )}
                      {!expense.property && !expense.unit && (
                        <span className="text-sm text-muted-foreground">
                          General
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{expense.vendor}</p>
                      <p className="text-sm text-muted-foreground">
                        {expense.paymentMethod}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-mono font-semibold">
                      ${expense.amount.toFixed(2)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <Calendar className="mr-1 h-3 w-3" />
                      {new Date(expense.date).toLocaleDateString()}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={getStatusColor(expense.status)}
                    >
                      {expense.status}
                    </Badge>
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
                          <Link href={`/expenses/${expense.id}`}>
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit Expense
                        </DropdownMenuItem>
                        {expense.receipt && (
                          <DropdownMenuItem>
                            <Download className="mr-2 h-4 w-4" />
                            Download Receipt
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {filteredExpenses.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8">
              <Receipt className="mb-4 h-12 w-12 text-muted-foreground" />
              <h3 className="mb-2 text-lg font-semibold">No expenses found</h3>
              <p className="text-muted-foreground">
                {searchTerm ||
                statusFilter !== "all" ||
                categoryFilter !== "all"
                  ? "No expenses match your current filters."
                  : "Get started by adding your first expense."}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
