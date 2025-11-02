import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Receipt, Building2, DollarSign, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function ExtraChargesPage() {
  return (
    <div className="min-h-full bg-background">
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col">
          <h1 className="text-3xl font-bold tracking-tight">Extra Charges</h1>
          <p className="text-muted-foreground mt-1">
            Manage additional charges for your properties
          </p>
        </div>

        {/* Navigation Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          {/* Catalog Card */}
          <Card className="hover:border-primary transition-colors">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Receipt className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-lg">Catalog</CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <CardDescription>
                Create and manage extra charge types like electricity, water, parking, and more
              </CardDescription>
              <Button asChild className="w-full">
                <Link href="/extra-charges/catalog">
                  View Catalog
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* By Unit Card */}
          <Card className="hover:border-primary transition-colors">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-lg">By Unit</CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <CardDescription>
                View and manage charges assigned to each property unit
              </CardDescription>
              <Button asChild className="w-full" variant="outline">
                <Link href="/extra-charges/by-unit">
                  View by Unit
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Payments Card */}
          <Card className="hover:border-primary transition-colors">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <DollarSign className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-lg">Payments</CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <CardDescription>
                Track and record extra charge payments from tenants
              </CardDescription>
              <Button asChild className="w-full" variant="outline">
                <Link href="/extra-charges/payments">
                  View Payments
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}