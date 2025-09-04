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
  TrendingUp,
  Calendar,
  Building2,
  Users,
  CheckCircle,
  AlertCircle,
  Clock,
  CreditCard,
  Banknote,
  Receipt,
  Eye,
  Edit,
  Download,
  Send,
  RefreshCw,
} from "lucide-react";

// Enhanced dummy data for payments - replace with your actual data fetching logic
const payments = [
  {
    id: "pay_1",
    tenant: {
      name: "Alice Johnson",
      email: "alice.johnson@email.com",
      phone: "+1 (555) 123-4567",
    },
    property: "Greenwood Heights",
    unit: "APT 101",
    amount: 1200.0,
    rentAmount: 1200.0,
    type: "rent",
    status: "received",
    paymentMethod: "Bank Transfer",
    transactionId: "TXN_001234",
    dueDate: "2024-09-01",
    paidDate: "2024-09-01",
    lateFee: 0,
    description: "September 2024 Rent",
    receipt: "receipt_rent_001.pdf",
  },
  {
    id: "pay_2",
    tenant: {
      name: "Bob Williams",
      email: "bob.williams@email.com",
      phone: "+1 (555) 987-6543",
    },
    property: "Lakeside Manor",
    unit: "UNIT 2B",
    amount: 1500.0,
    rentAmount: 1500.0,
    type: "rent",
    status: "received",
    paymentMethod: "Credit Card",
    transactionId: "TXN_001235",
    dueDate: "2024-09-01",
    paidDate: "2024-08-30",
    lateFee: 0,
    description: "September 2024 Rent - Early Payment",
    receipt: "receipt_rent_002.pdf",
  },
  {
    id: "pay_3",
    tenant: {
      name: "Charlie Brown",
      email: "charlie.brown@email.com",
      phone: "+1 (555) 234-5678",
    },
    property: "Greenwood Heights",
    unit: "APT 205",
    amount: 1150.0,
    rentAmount: 1100.0,
    type: "rent",
    status: "received",
    paymentMethod: "Check",
    transactionId: "CHK_789",
    dueDate: "2024-09-01",
    paidDate: "2024-09-05",
    lateFee: 50.0,
    description: "September 2024 Rent + Late Fee",
    receipt: "receipt_rent_003.pdf",
  },
  {
    id: "pay_4",
    tenant: {
      name: "Eva Rodriguez",
      email: "eva.rodriguez@email.com",
      phone: "+1 (555) 345-6789",
    },
    property: "Sunset Plaza",
    unit: "APT 401",
    amount: 1350.0,
    rentAmount: 1350.0,
    type: "rent",
    status: "pending",
    paymentMethod: "Auto-Pay",
    transactionId: null,
    dueDate: "2024-09-01",
    paidDate: null,
    lateFee: 0,
    description: "September 2024 Rent - Auto-Pay Scheduled",
    receipt: null,
  },
  {
    id: "pay_5",
    tenant: {
      name: "David Chen",
      email: "david.chen@email.com",
      phone: "+1 (555) 456-7890",
    },
    property: "Metro Square",
    unit: "SUITE 301",
    amount: 500.0,
    rentAmount: 0,
    type: "deposit",
    status: "received",
    paymentMethod: "Bank Transfer",
    transactionId: "TXN_001236",
    dueDate: "2024-08-25",
    paidDate: "2024-08-25",
    lateFee: 0,
    description: "Security Deposit",
    receipt: "receipt_deposit_001.pdf",
  },
  {
    id: "pay_6",
    tenant: {
      name: "Sarah Wilson",
      email: "sarah.wilson@email.com",
      phone: "+1 (555) 567-8901",
    },
    property: "Riverside Apartments",
    unit: "APT 102",
    amount: 1400.0,
    rentAmount: 1400.0,
    type: "rent",
    status: "overdue",
    paymentMethod: "Bank Transfer",
    transactionId: null,
    dueDate: "2024-08-01",
    paidDate: null,
    lateFee: 100.0,
    description: "August 2024 Rent - OVERDUE",
    receipt: null,
  },
  {
    id: "pay_7",
    tenant: {
      name: "Mike Thompson",
      email: "mike.thompson@email.com",
      phone: "+1 (555) 678-9012",
    },
    property: "Downtown Lofts",
    unit: "LOFT 3C",
    amount: 200.0,
    rentAmount: 0,
    type: "utility",
    status: "received",
    paymentMethod: "Credit Card",
    transactionId: "TXN_001237",
    dueDate: "2024-08-15",
    paidDate: "2024-08-14",
    lateFee: 0,
    description: "Utility Reimbursement - August",
    receipt: "receipt_utility_001.pdf",
  },
  {
    id: "pay_8",
    tenant: {
      name: "Lisa Garcia",
      email: "lisa.garcia@email.com",
      phone: "+1 (555) 789-0123",
    },
    property: "Parkview Heights",
    unit: "APT 501",
    amount: 75.0,
    rentAmount: 0,
    type: "fee",
    status: "received",
    paymentMethod: "Online Payment",
    transactionId: "TXN_001238",
    dueDate: "2024-08-20",
    paidDate: "2024-08-20",
    lateFee: 0,
    description: "Pet Fee - Monthly",
    receipt: "receipt_fee_001.pdf",
  },
];

// Status color mapping
const getStatusColor = (status: string) => {
  switch (status) {
    case "received":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
    case "pending":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
    case "overdue":
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
    case "partial":
      return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
  }
};

// Payment type color mapping
const getTypeColor = (type: string) => {
  switch (type) {
    case "rent":
      return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
    case "deposit":
      return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300";
    case "utility":
      return "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-300";
    case "fee":
      return "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-300";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case "received":
      return <CheckCircle className="h-4 w-4" />;
    case "pending":
      return <Clock className="h-4 w-4" />;
    case "overdue":
      return <AlertCircle className="h-4 w-4" />;
    default:
      return <Clock className="h-4 w-4" />;
  }
};

export default function PaymentsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  // Filter payments based on search and filters
  const filteredPayments = payments.filter((payment) => {
    const matchesSearch =
      payment.tenant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.property.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.unit.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.description.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || payment.status === statusFilter;
    const matchesType = typeFilter === "all" || payment.type === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  // Calculate summary statistics
  const totalReceived = payments
    .filter((p) => p.status === "received")
    .reduce((sum, payment) => sum + payment.amount, 0);

  const pendingAmount = payments
    .filter((p) => p.status === "pending")
    .reduce((sum, payment) => sum + payment.amount, 0);

  const overdueAmount = payments
    .filter((p) => p.status === "overdue")
    .reduce((sum, payment) => sum + (payment.amount + payment.lateFee), 0);

  const monthlyRent = payments
    .filter((p) => p.type === "rent")
    .reduce((sum, payment) => sum + payment.rentAmount, 0);

  return (
    <div className="flex-1 space-y-4 p-4 pt-6 md:p-8">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Payments</h2>
        <div className="flex items-center space-x-2">
          <Button asChild>
            <Link href="/payments/new">
              <PlusCircle className="mr-2 h-4 w-4" />
              Record Payment
            </Link>
          </Button>
          <Button variant="outline">
            <Upload className="mr-2 h-4 w-4" />
            Import
          </Button>
          <Button variant="outline">
            <Send className="mr-2 h-4 w-4" />
            Send Reminders
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Received
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ${totalReceived.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {payments.filter((p) => p.status === "received").length} payments
              received
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Pending Payments
            </CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              ${pendingAmount.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {payments.filter((p) => p.status === "pending").length} payments
              pending
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Overdue Amount
            </CardTitle>
            <AlertCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              ${overdueAmount.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {payments.filter((p) => p.status === "overdue").length} overdue
              payments
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Monthly Rent Roll
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${monthlyRent.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Expected monthly income
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Management</CardTitle>
          <CardDescription>
            Track rent payments, deposits, and other tenant payments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by tenant, property, or unit..."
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
                  <SelectItem value="received">Received</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                  <SelectItem value="partial">Partial</SelectItem>
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="rent">Rent</SelectItem>
                  <SelectItem value="deposit">Deposit</SelectItem>
                  <SelectItem value="utility">Utility</SelectItem>
                  <SelectItem value="fee">Fee</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payments Table */}
      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tenant</TableHead>
                <TableHead>Property/Unit</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Payment Method</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPayments.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell className="font-medium">
                    <div className="space-y-1">
                      <p className="font-semibold">{payment.tenant.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {payment.tenant.email}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center">
                        <Building2 className="mr-1 h-3 w-3" />
                        <span className="font-medium">{payment.property}</span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Unit: {payment.unit}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="font-mono font-semibold">
                        ${payment.amount.toFixed(2)}
                      </div>
                      {payment.lateFee > 0 && (
                        <div className="text-sm text-red-600">
                          +${payment.lateFee} late fee
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={getTypeColor(payment.type)}
                    >
                      {payment.type}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <Calendar className="mr-1 h-3 w-3" />
                      {new Date(payment.dueDate).toLocaleDateString()}
                    </div>
                    {payment.paidDate && (
                      <div className="text-sm text-muted-foreground">
                        Paid: {new Date(payment.paidDate).toLocaleDateString()}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(payment.status)}
                      <Badge
                        variant="secondary"
                        className={getStatusColor(payment.status)}
                      >
                        {payment.status}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      {payment.paymentMethod === "Credit Card" && (
                        <CreditCard className="mr-1 h-3 w-3" />
                      )}
                      {payment.paymentMethod === "Bank Transfer" && (
                        <Banknote className="mr-1 h-3 w-3" />
                      )}
                      {payment.paymentMethod === "Check" && (
                        <Receipt className="mr-1 h-3 w-3" />
                      )}
                      <span className="text-sm">{payment.paymentMethod}</span>
                    </div>
                    {payment.transactionId && (
                      <div className="text-xs text-muted-foreground mt-1">
                        ID: {payment.transactionId}
                      </div>
                    )}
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
                          <Link href={`/payments/${payment.id}`}>
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit Payment
                        </DropdownMenuItem>
                        {payment.receipt && (
                          <DropdownMenuItem>
                            <Download className="mr-2 h-4 w-4" />
                            Download Receipt
                          </DropdownMenuItem>
                        )}
                        {payment.status === "pending" && (
                          <DropdownMenuItem>
                            <RefreshCw className="mr-2 h-4 w-4" />
                            Mark as Received
                          </DropdownMenuItem>
                        )}
                        {payment.status === "overdue" && (
                          <DropdownMenuItem>
                            <Send className="mr-2 h-4 w-4" />
                            Send Reminder
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600">
                          <AlertCircle className="mr-2 h-4 w-4" />
                          Void Payment
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {filteredPayments.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8">
              <DollarSign className="mb-4 h-12 w-12 text-muted-foreground" />
              <h3 className="mb-2 text-lg font-semibold">No payments found</h3>
              <p className="text-muted-foreground">
                {searchTerm || statusFilter !== "all" || typeFilter !== "all"
                  ? "No payments match your current filters."
                  : "Get started by recording your first payment."}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
