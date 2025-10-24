import Link from "next/link";
import { getServerSession } from "@/lib/cached-auth-fns";
import { app } from "@/shared/constants/app";
import {
    Building2,
    CreditCard,
    DollarSign,
    Receipt,
    Percent,
    Wrench,
    MessageSquare,
    FileText,
    Shield,
    ArrowRight,
    Settings,
    type LucideIcon,
    LucideProps,
    Crown,
} from "lucide-react";
import { TenantsIcon, UnitsIcon } from "@/shared/components/icons";

type Section = {
    title: string;
    href: string;
    description: string;
    icon: LucideIcon | React.FC<LucideProps>;
};

const sections: Section[] = [
    { title: "Properties", href: "/properties", description: "Manage your rental properties.", icon: Building2 },
    { title: "Units", href: "/units", description: "Manage individual units and availability.", icon: UnitsIcon },
    { title: "Tenants", href: "/tenants", description: "Manage tenants and arrears.", icon: TenantsIcon },
    { title: "Payments", href: "/payments", description: "View and Record tenant payments", icon: CreditCard },
    { title: "Manage Rent", href: "/rent", description: "View and Manage rent amounts", icon: DollarSign },
    { title: "Subscription", href: "/subscription", description: "Manage your subscription and SMS balance.", icon: Crown },
    { title: "Expenses", href: "/expenses", description: "Track property expenses and their costs.", icon: Receipt },
    { title: "Discounts", href: "/discounts", description: "Manage tenant discounts and concessions.", icon: Percent },
    { title: "Maintenance", href: "/maintenance-requests", description: "Track maintenance requests and costs.", icon: Wrench },
    { title: "Communications", href: "/sms", description: "Send SMS updates to tenants.", icon: MessageSquare },
    { title: "Activity Log", href: "/activity-log", description: "Audit trail for important activities in the system.", icon: FileText },
    { title: "Access Control", href: "/access-control", description: "Invite users (e.g caretaker) and configure their permissions.", icon: Shield },
    { title: "Settings", href: "/settings", description: "Configure application preferences and account settings.", icon: Settings },
];

export default async function HomePage() {
    const session = await getServerSession();
    const rawName = session?.user?.name ?? session?.user?.email ?? null;
    const firstName = rawName ? String(rawName).split(" ")[0] : null;

    return (
        <div className="space-y-12">
            {/* Hero Section */}
            <div className="space-y-3">
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                    {firstName ? (
                        <>
                            Welcome back, <span className="text-primary">{firstName}</span>
                        </>
                    ) : (
                        `Welcome to ${app.name}`
                    )}
                </h1>
                <p className="text-muted-foreground text-lg max-w-2xl">
                    Manage your rental properties efficiently.
                    <Link href="/checklist" className="ml-2 text-primary font-medium hover:underline inline-flex items-center gap-1 group">
                        See the checklist
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                </p>
            </div>

            {/* Quick Access Grid */}
            <div className="space-y-6">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Quick Access</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 border rounded-lg overflow-hidden">
                    {sections.map((s) => (
                        <Link
                            key={s.title + String(s.href)}
                            href={s.href}
                            className="group relative p-5 bg-background hover:bg-muted/50 border-b sm:border-r last:border-b-0 sm:last:border-r-0 lg:[&:nth-child(3n)]:border-r-0 xl:[&:nth-child(3n)]:border-r xl:[&:nth-child(4n)]:border-r-0 transition-colors"
                        >
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                        <s.icon className="h-5 w-5" />
                                    </div>
                                    <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="font-semibold text-sm group-hover:text-primary transition-colors">
                                        {s.title}
                                    </h3>
                                    <p className="text-xs text-muted-foreground leading-relaxed">
                                        {s.description}
                                    </p>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}