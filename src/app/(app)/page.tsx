import Link from "next/link";
import { getServerSession } from "@/lib/cached-auth-fns";
import { app } from "@/shared/constants/app";

const sections = [
    { title: "Properties", href: "/properties", description: "Manage your rental properties." },
    { title: "Units", href: "/units", description: "Manage individual units and availability." },
    { title: "Tenants", href: "/tenants", description: "Manage tenants and arrears." },
    { title: "Payments", href: "/payments", description: "View and Record tenant payments" },
    { title: "Manage Rent", href: "/rent", description: "View and Manage rent amounts" },
    { title: "Expenses", href: "/expenses", description: "Track property expenses and their costs." },
    { title: "Discounts", href: "/discounts", description: "Manage tenant discounts and concessions." },
    { title: "Maintenance", href: "/maintenance-requests", description: "Track maintenance requests and costs." },
    { title: "Communications", href: "/sms", description: "Send SMS updates to tenants." },
    { title: "Activity Log", href: "/activity-log", description: "Audit trail for important activities in the system." },
    { title: "Access Control", href: "/access-control", description: "Invite users (e.g caretaker) and configure their permissions." },
];

export default async function HomePage() {
    const session = await getServerSession();
    const rawName = session?.user?.name ?? session?.user?.email ?? null;
    const firstName = rawName ? String(rawName).split(" ")[0] : null;

    return (
        <div className="space-y-6">
            <div className="">
                <div className="">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">{firstName ? `Welcome back, ${firstName}` : "Welcome to "+app.name}</h1>
                        <p className="text-muted-foreground m-1 mb-0">
                            What to do next? {" "}
                            <Link href="/checklist" className="text-primary hover:underline">Follow the checklist</Link>.</p>
                    </div>
                </div>
            </div>

            <div className="">
                <h2 className="text-lg font-semibold">Quick links</h2>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {sections.map((s) => (
                        <Link key={s.title} href={s.href} className="group block rounded-lg border bg-background/50 p-4 hover:shadow-lg transition-shadow">
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <h3 className="font-semibold group-hover:text-primary">{s.title}</h3>
                                    <p className="text-sm text-muted-foreground mt-1">{s.description}</p>
                                </div>
                                <div className="text-muted-foreground">→</div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}
