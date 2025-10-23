import { notFound } from "next/navigation";
import { getProperty } from "@/features/properties/server/get-property";
import { formatCurrency } from "@/lib/format";
import { StatCard, StatsGrid, ErrorLoading } from "@/shared/components";
import { format } from "date-fns-tz";
import { LOCAL_TIMEZONE } from "@/shared/constants/date";
import {
    Building,
    Building2,
    DollarSign,
    Home,
    MapPin,
    Users,
    TrendingDown,
    TrendingUp,
} from "lucide-react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

interface PropertyPageProps {
    params: Promise<{ id: string }>;
}

export default async function PropertyPage({ params }: PropertyPageProps) {
    const { id } = await params;
    const propertyId = parseInt(id);

    if (isNaN(propertyId)) {
        notFound();
    }

    const now = new Date();
    const currentMonthName = format(now, "LLLL", { timeZone: LOCAL_TIMEZONE });

    const result = await getProperty({ id: propertyId });

    if (!result?.data?.success || !result?.data?.payload) {
        return (
            <div className="flex-1 space-y-4">
                <div className="flex flex-col items-center justify-between">
                    <div className="flex items-center justify-between gap-4 w-full">
                        <h1 className="text-3xl font-bold tracking-tight">Property</h1>
                    </div>
                </div>
                <Card>
                    <CardContent className="py-8">
                        <ErrorLoading
                            title="Error loading property"
                            subtitle={result?.data?.message || "Failed to load property"}
                            icon={<Building />}
                        />
                    </CardContent>
                </Card>
            </div>
        );
    }

    const property = result.data.payload;

    // Calculate stats
    const totalUnits = property.totalUnits;
    const occupiedUnits = property.activeTenancies;
    const vacantUnits = totalUnits - occupiedUnits;
    const occupancyRate = totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0;

    return (
        <div className="min-h-full bg-background">
            <div className="space-y-8">
                <div className="flex flex-col items-center justify-between">
                    <div className="flex items-center justify-between gap-4 w-full">
                        <div className="flex items-center gap-4">
                            <h1 className="text-3xl font-bold tracking-tight">{property.name}</h1>
                        </div>
                    </div>
                    <div className="flex items-center text-muted-foreground mt-1 w-full">
                        <MapPin className="mr-1 h-4 w-4" />
                        {property.location}
                    </div>
                </div>

                {/* Summary Cards */}
                <StatsGrid>
                    <StatCard
                        title="Total Units"
                        value={totalUnits}
                        description={`${occupiedUnits} occupied, ${vacantUnits} vacant`}
                        icon={Home}
                    />
                    <StatCard
                        title="Occupancy Rate"
                        value={`${occupancyRate}%`}
                        description={`${occupiedUnits} of ${totalUnits} units occupied`}
                        icon={Users}
                    />
                    <StatCard
                        title={`${currentMonthName} Revenue`}
                        value={formatCurrency(property.monthlyRevenue, "Ksh")}
                        description="Rent collected this month"
                        icon={DollarSign}
                    />
                    <StatCard
                        title="Expected Monthly Rent"
                        value={formatCurrency(property.expectedMonthlyRent, "Ksh")}
                        description="Rent expected from occupied units"
                        icon={Building2}
                    />
                </StatsGrid>

                {/* Financial Overview */}
                <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Arrears</CardTitle>
                            <TrendingDown className="h-4 w-4 text-red-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-600">
                                {formatCurrency(property.totalArrears, "Ksh")}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Outstanding payments
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Advance Payments</CardTitle>
                            <TrendingUp className="h-4 w-4 text-green-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">
                                {formatCurrency(property.totalAdvancePayments, "Ksh")}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Prepaid amounts
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Navigation Links */}
                <div className="grid gap-4 md:grid-cols-2">
                    <div className="group relative overflow-hidden rounded-xl border bg-card transition-all hover:shadow-lg hover:border-primary/20">
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-primary/0 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                        <div className="relative p-5 space-y-4">
                            <div className="flex items-center gap-2.5">
                                <div className="rounded-lg bg-primary/10 p-2 transition-colors group-hover:bg-primary/15">
                                    <Home className="h-4 w-4 text-primary" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-semibold tracking-tight">Units</h3>
                                    <p className="text-xs text-muted-foreground">
                                        Manage units and occupancy
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-end justify-between pt-2 border-t">
                                <div className="flex items-baseline gap-1.5">
                                    <span className="text-2xl font-bold text-card-foreground">{totalUnits}</span>
                                    <span className="text-xs text-muted-foreground">units</span>
                                </div>
                                <Button asChild variant="link" className="p-0 h-auto text-sm">
                                    <Link href={`/units?property=${property.id}`} className="flex items-center gap-1 group/link">
                                        <span>View all</span>
                                        <span className="transition-transform group-hover/link:translate-x-0.5">→</span>
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div className="group relative overflow-hidden rounded-xl border bg-card transition-all hover:shadow-lg hover:border-primary/20">
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-primary/0 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                        <div className="relative p-5 space-y-4">
                            <div className="flex items-center gap-2.5">
                                <div className="rounded-lg bg-primary/10 p-2 transition-colors group-hover:bg-primary/15">
                                    <Users className="h-4 w-4 text-primary" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-semibold tracking-tight">Tenants</h3>
                                    <p className="text-xs text-muted-foreground">
                                        View tenant information and payments
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-end justify-between pt-2 border-t">
                                <div className="flex items-baseline gap-1.5">
                                    <span className="text-2xl font-bold text-card-foreground">{occupiedUnits}</span>
                                    <span className="text-xs text-muted-foreground">active</span>
                                </div>
                                <Button asChild variant="link" className="p-0 h-auto text-sm">
                                    <Link href={`/tenants?q=${encodeURIComponent(property.name)}`} className="flex items-center gap-1 group/link">
                                        <span>View all</span>
                                        <span className="transition-transform group-hover/link:translate-x-0.5">→</span>
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}