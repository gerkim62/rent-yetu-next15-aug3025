import Link from "next/link";
import { getServerSession } from "@/lib/cached-auth-fns";

const sections = [
    { title: "Properties", href: "/properties", description: "Manage buildings, units and availability." },
    { title: "Units", href: "/units", description: "Manage individual units and availability." },
    { title: "Tenants", href: "/tenants", description: "View and manage tenant profiles and leases." },
    { title: "Payments", href: "/payments", description: "Record and reconcile transactions." },
    { title: "Manage Rent", href: "/rent", description: "Configure rent rules and schedules." },
    { title: "Expenses", href: "/expenses", description: "Track property expenses and receipts." },
    { title: "Discounts", href: "/discounts", description: "Manage discounts and concessions." },
    { title: "Maintenance", href: "/maintenance-requests", description: "Track maintenance requests and costs." },
    { title: "Communications", href: "/sms", description: "Send SMS and email updates to tenants." },
    { title: "Activity Log", href: "/activity-log", description: "Audit trail for important account activity." },
    { title: "Access Control", href: "/access-control", description: "Invite users and configure permissions." },
];

export default async function HomePage() {
    const session = await getServerSession();
    const rawName = session?.user?.name ?? session?.user?.email ?? null;
    const firstName = rawName ? String(rawName).split(" ")[0] : null;

    return (
        <div className="space-y-6">
            <div className="container mx-auto px-4">
                <div className="rounded-lg bg-card/60 p-6 shadow-sm backdrop-blur">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">{firstName ? `Welcome back, ${firstName}` : "Welcome to RentYetu"}</h1>
                        <p className="text-muted-foreground mt-1">A modern property management experience — quick access to the features you use most.</p>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4">
                <h2 className="text-lg font-semibold">Quick links</h2>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {sections.map((s) => (
                        <Link key={s.title} href={s.href} className="group block rounded-lg border bg-background/50 p-4 hover:shadow-lg transition-shadow">
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <h3 className="text-sm font-semibold group-hover:text-primary">{s.title}</h3>
                                    <p className="text-xs text-muted-foreground mt-1">{s.description}</p>
                                </div>
                                <div className="text-muted-foreground text-sm">→</div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}
