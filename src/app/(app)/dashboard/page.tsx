import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { formatCurrency } from "@/lib/format";
import {
  AlertTriangle,
  Building2,
  Calendar,
  CheckCircle,
  FileText,
  Home,
  MessageSquare,
  Minus,
  Plus,
  Star,
  Users,
} from "lucide-react";

const PropertyDashboard = () => {

  // if (Math.random() < 0.5) {
  //   console.error("Simulated error for testing purposes");
  //   throw new Error("Simulated error for testing purposes");
  // }

  return (
    <div className="space-y-6">
      {/* Header with Property Chooser */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2 flex items-center gap-2">
            <Building2 className="h-8 w-8 text-primary" />
            Property Dashboard
          </h1>
          <p className="text-muted-foreground">
            Manage property
          </p>
        </div>
        <div className="w-full md:w-64">
          <Select>
            <SelectTrigger>
              <SelectValue placeholder="Select Property" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="property-1">Greenwood Apartments</SelectItem>
              <SelectItem value="property-2">Sunset Villas</SelectItem>
              <SelectItem value="property-3">Downtown Lofts</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Tenant Arrears */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-3 space-y-0">
            <div className="p-2 bg-destructive/10 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </div>
            <CardTitle className="text-lg">Tenant Arrears</CardTitle>
          </CardHeader>
          <Separator />
          <CardContent>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-sm text-muted-foreground">
                  Amount in Arrears
                </p>
                <p className="text-2xl font-bold text-destructive">{formatCurrency(12450, "Ksh")}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  Tenant Count
                </p>
                <p className="text-2xl font-bold">8</p>
              </div>
            </div>
            <Separator className="mb-4" />
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1 flex items-center gap-2"
              >
                <Users className="h-4 w-4" />
                View All
              </Button>
              <Button className="flex-1 flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Send Reminders
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Advance Payments */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-3 space-y-0">
            <div className="p-2 bg-secondary rounded-lg">
              <CheckCircle className="h-5 w-5 text-primary" />
            </div>
            <CardTitle className="text-lg">Advance Payments</CardTitle>
          </CardHeader>
          <Separator />
          <CardContent>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-sm text-muted-foreground">
                  Total Advance Amount
                </p>
                <p className="text-2xl font-bold text-primary">{formatCurrency(8750, "Ksh")}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  Tenant Count
                </p>
                <p className="text-2xl font-bold">12</p>
              </div>
            </div>
            <Separator className="mb-4" />
            <Button
              variant="outline"
              className="w-full flex items-center gap-2"
            >
              <Users className="h-4 w-4" />
              View All
            </Button>
          </CardContent>
        </Card>

        {/* Payments This Month */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-3 space-y-0">
            <div className="p-2 bg-secondary rounded-lg">
              <Calendar className="h-5 w-5 text-primary" />
            </div>
            <CardTitle className="text-lg">Payments This Month</CardTitle>
          </CardHeader>
          <Separator />
          <CardContent>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-sm text-muted-foreground">Expected Rent</p>
                <p className="text-2xl font-bold">{formatCurrency(45000, "Ksh")}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Paid Rent</p>
                <p className="text-2xl font-bold text-primary">{formatCurrency(38250, "Ksh")}</p>
              </div>
            </div>
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <p className="text-sm text-muted-foreground">
                  Payment Progress
                </p>
                <p className="text-sm font-semibold">85%</p>
              </div>
              <Progress value={85} />
            </div>
            <Separator className="mb-4" />
            <Button className="w-full flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Record a Payment
            </Button>
          </CardContent>
        </Card>

        {/* Occupancy */}
        <Card>
          <CardHeader className="flex flex-row items-center gap-3 space-y-0">
            <div className="p-2 bg-secondary rounded-lg">
              <Home className="h-5 w-5 text-primary" />
            </div>
            <CardTitle className="text-lg">Occupancy</CardTitle>
          </CardHeader>
          <Separator />
          <CardContent>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-sm text-muted-foreground">Total Units</p>
                <p className="text-2xl font-bold">50</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Occupied Units</p>
                <p className="text-2xl font-bold text-primary">42</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-sm text-muted-foreground">Vacant Units</p>
                <p className="text-2xl font-bold text-muted-foreground">8</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Occupancy %</p>
                <p className="text-2xl font-bold">84%</p>
              </div>
            </div>
            <Separator className="mb-4" />
            <div className="flex gap-3">
              <Button className="flex-1 flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add Tenant(s)
              </Button>
              <Button
                variant="outline"
                className="flex-1 flex items-center gap-2"
              >
                <Minus className="h-4 w-4" />
                Remove Tenant(s)
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader className="flex flex-row items-center gap-3 space-y-0">
          <div className="p-2 bg-muted rounded-lg">
            <Star className="h-5 w-5 text-primary" />
          </div>
          <CardTitle className="text-lg">Quick Actions</CardTitle>
        </CardHeader>
        <Separator />
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <Button variant="outline" className="flex gap-2">
              <Building2 className="h-4 w-4" />
              Add Property
            </Button>
            <Button variant="outline" className="flex gap-2">
              <Plus className="h-4 w-4" />
              Add Unit
            </Button>
            <Button variant="outline" className="flex gap-2">
              <FileText className="h-4 w-4" />
              Generate Invoices
            </Button>
            <Button variant="outline" className="flex gap-2">
              <MessageSquare className="h-4 w-4" />
              Send Message
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PropertyDashboard;
