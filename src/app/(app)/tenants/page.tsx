import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  MoreHorizontal,
  PlusCircle,
  Upload,
  MessageSquare,
} from "lucide-react";

// Dummy data for tenants - replace with your actual data fetching logic
const tenants = [
  {
    id: "tnt_1",
    name: "Alice Johnson",
    property: "Greenwood Heights",
    unit: "APT 101",
    phone: "+1 (555) 123-4567",
    balance: 250.0,
  },
  {
    id: "tnt_2",
    name: "Bob Williams",
    property: "Lakeside Manor",
    unit: "UNIT 2B",
    phone: "+1 (555) 987-6543",
    balance: -50.0, // Negative balance could indicate a credit
  },
  {
    id: "tnt_3",
    name: "Charlie Brown",
    property: "Greenwood Heights",
    unit: "APT 205",
    phone: "+1 (555) 234-5678",
    balance: 0.0,
  },
  {
    id: "tnt_4",
    name: "Diana Miller",
    property: "Downtown Lofts",
    unit: "LOFT 3C",
    phone: "+1 (555) 876-5432",
    balance: 1200.0,
  },
];

export default function TenantsPage() {
  return (
    <div className="container mx-auto py-10">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Tenants (8)</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Upload className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Tenant
          </Button>
        </div>
      </div>

      <div className="rounded-md border">
        <div className="w-full overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tenant</TableHead>
                <TableHead>Property</TableHead>
                <TableHead>Unit</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead className="text-right">Balance</TableHead>
                <TableHead className="text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tenants.map((tenant) => (
                <TableRow key={tenant.id}>
                  <TableCell className="font-medium">
                    <Link
                      href={`/tenants/${tenant.id}`}
                      className="hover:underline"
                    >
                      {tenant.name}
                    </Link>
                  </TableCell>
                  <TableCell>{tenant.property}</TableCell>
                  <TableCell>{tenant.unit}</TableCell>
                  <TableCell>{tenant.phone}</TableCell>
                  <TableCell className="text-right">
                    {tenant.balance.toLocaleString("en-US", {
                      style: "currency",
                      currency: "USD",
                    })}
                  </TableCell>
                  <TableCell className="text-center">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>View Details</DropdownMenuItem>
                        <DropdownMenuItem>Send Message</DropdownMenuItem>
                        <DropdownMenuItem className="text-red-500">
                          Remove Tenant
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
