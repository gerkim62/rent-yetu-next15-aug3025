import { getServerSession } from "@/lib/cached-auth-fns";
import { HomeIcon, TenantsIcon, UnitsIcon } from "@/shared/components/icons";
import { app } from "@/shared/constants/app";
import {
    ArrowRight,
    Building2,
    Cog,
    CreditCard,
    Crown,
    DollarSign,
    FileText,
    Folder,
    LucideProps,
    MessageSquare,
    Percent,
    Receipt,
    Settings,
    Shield,
    ShieldCheck,
    UserX,
    Wallet,
    Wrench,
    type LucideIcon
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

type Section = {
    title: string;
    href: string;
    description: string;
    icon: LucideIcon | React.FC<LucideProps>;
    category: "core" | "financial" | "operations" | "admin";
    accent?: string;
};

const sections: Section[] = [
    { title: "Properties", href: "/properties", description: "Manage your rental properties.", icon: Building2, category: "core", accent: "from-blue-500 to-cyan-500" },
    { title: "Units", href: "/units", description: "Manage individual units and availability.", icon: UnitsIcon, category: "core", accent: "from-violet-500 to-purple-500" },
    { title: "Tenants", href: "/tenants", description: "Manage tenants and arrears.", icon: TenantsIcon, category: "core", accent: "from-emerald-500 to-teal-500" },
    { title: "Removed Tenants", href: "/removed-tenants", description: "View and manage removed tenants.", icon: UserX, category: "core", accent: "from-red-500 to-orange-500" },
    { title: "Payments", href: "/payments", description: "View and Record tenant payments", icon: CreditCard, category: "financial", accent: "from-amber-500 to-orange-500" },
    { title: "Manage Rent", href: "/rent", description: "View and Manage rent amounts", icon: DollarSign, category: "financial", accent: "from-green-500 to-emerald-500" },
    { title: "Subscription", href: "/subscription", description: "Manage your subscription and SMS balance.", icon: Crown, category: "admin", accent: "from-yellow-500 to-amber-500" },
    { title: "Expenses", href: "/expenses", description: "Track property expenses and their costs.", icon: Receipt, category: "financial", accent: "from-red-500 to-pink-500" },
    { title: "Discounts", href: "/discounts", description: "Manage tenant discounts and concessions.", icon: Percent, category: "financial", accent: "from-fuchsia-500 to-pink-500" },
    { title: "Maintenance", href: "/maintenance-requests", description: "Track maintenance requests and costs.", icon: Wrench, category: "operations", accent: "from-orange-500 to-red-500" },
    { title: "Communications", href: "/sms", description: "Send SMS updates to tenants.", icon: MessageSquare, category: "operations", accent: "from-sky-500 to-blue-500" },
    { title: "Documents", href: "/document-management", description: "Manage property documents and files.", icon: Folder, category: "operations", accent: "from-blue-500 to-indigo-500" },
    { title: "Activity Log", href: "/activity-log", description: "Audit trail for important activities in the system.", icon: FileText, category: "admin", accent: "from-slate-500 to-gray-500" },
    { title: "Access Control", href: "/access-control", description: "Invite users (e.g caretaker) and configure their permissions.", icon: Shield, category: "admin", accent: "from-indigo-500 to-blue-500" },
    { title: "Settings", href: "/settings", description: "Configure application preferences and account settings.", icon: Settings, category: "admin", accent: "from-gray-500 to-slate-500" },
];

type Category = "core" | "financial" | "operations" | "admin";

const categoryLabels = {
    core: { label: "Core Management", icon: HomeIcon },
    financial: { label: "Financial", icon: Wallet },
    operations: { label: "Operations", icon: Cog },
    admin: { label: "Administration", icon: ShieldCheck }
};

export default async function HomePage() {
    const session = await getServerSession();
    const rawName = session?.user?.name ?? session?.user?.email ?? null;
    const firstName = rawName ? String(rawName).split(" ")[0] : null;

    const initial: Record<Category, Section[]> = {
        core: [],
        financial: [],
        operations: [],
        admin: []
    };

    const groupedSections = sections.reduce((acc, section) => {
        acc[section.category].push(section);
        return acc;
    }, initial);

    return (
        <div className="space-y-8 pb-12">
            {/* Hero Section with Gradient */}
            <div className="relative overflow-hidden rounded-xl md:rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-background border border-primary/20 p-4 sm:p-6 md:p-8">
                <div className="relative z-10 space-y-2 sm:space-y-3">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium">
                        <Image
                            alt="RentYetu Logo"
                            width={14}
                            height={14}
                            src={"/logo.png"} className="h-3.5 w-3.5" />
                        <span>
                            {
                                app.name
                            }
                        </span>
                    </div>
                    <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold tracking-tight">
                        {firstName ? (
                            <>
                                Hey {firstName},<br />
                                <span className="text-muted-foreground font-normal">let's manage your properties</span>
                            </>
                        ) : (
                            <>
                                Welcome to<br />
                                <span className="text-primary">{app.name}</span>
                            </>
                        )}
                    </h1>
                    <p className="text-muted-foreground text-sm sm:text-base max-w-2xl">
                        Everything you need to manage rental properties in one place.
                    </p>
                    <Link
                        href="/checklist"
                        className="inline-flex items-center gap-2 text-primary font-medium hover:gap-3 transition-all group"
                    >
                        <span>View setup checklist</span>
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>

                {/* Decorative elements */}
                <div className="absolute top-0 right-0 w-24 h-24 sm:w-32 sm:h-32 md:w-48 md:h-48 lg:w-64 lg:h-64 bg-primary/5 rounded-full blur-2xl md:blur-3xl" />
                <div className="absolute bottom-0 left-0 w-16 h-16 sm:w-24 sm:h-24 md:w-32 md:h-32 lg:w-48 lg:h-48 bg-primary/5 rounded-full blur-2xl md:blur-3xl" />
            </div>

            {/* Grouped Navigation Cards */}
            <div className="space-y-8">
                {(Object.keys(groupedSections) as Array<keyof typeof categoryLabels>).map((category) => {
                    const CategoryIcon = categoryLabels[category].icon;
                    return (
                        <div key={category} className="space-y-4">
                            {/* Category Header */}
                            <div className="flex items-center gap-3">
                                <CategoryIcon className="h-5 w-5 text-muted-foreground" />
                                <h2 className="text-lg font-semibold">{categoryLabels[category].label}</h2>
                            </div>

                            {/* Cards Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {groupedSections[category].map((section) => (
                                    <Link
                                        key={section.title}
                                        href={section.href}
                                        className="group relative overflow-hidden rounded-xl border bg-card hover:shadow-lg hover:shadow-primary/5 hover:border-primary/30 transition-all duration-300"
                                    >
                                        {/* Gradient accent on hover */}
                                        <div className={`absolute inset-0 bg-gradient-to-br ${section.accent} opacity-0 group-hover:opacity-5 transition-opacity`} />

                                        <div className="relative p-6 space-y-4">
                                            {/* Icon with gradient background */}
                                            <div className="relative">
                                                <div className={`absolute inset-0 bg-gradient-to-br ${section.accent} opacity-10 blur-xl group-hover:opacity-20 transition-opacity`} />
                                                <div className={`relative inline-flex p-3 rounded-xl bg-gradient-to-br ${section.accent} text-white`}>
                                                    <section.icon className="h-6 w-6" />
                                                </div>
                                            </div>

                                            {/* Content */}
                                            <div className="space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <h3 className="font-semibold text-base group-hover:text-primary transition-colors">
                                                        {section.title}
                                                    </h3>
                                                    <ArrowRight className="h-4 w-4 text-muted-foreground sm:opacity-0 sm:-translate-x-2 sm:group-hover:opacity-100 sm:group-hover:translate-x-0 transition-all" />
                                                </div>
                                                <p className="text-sm text-muted-foreground leading-relaxed">
                                                    {section.description}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Bottom accent line */}
                                        <div className={`h-1 bg-gradient-to-r ${section.accent} transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left`} />
                                    </Link>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Quick Stats / Info Banner (Optional) */}
            <div className="rounded-xl border bg-muted/30 p-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <p className="text-sm font-medium">Need help getting started?</p>
                        <p className="text-sm text-muted-foreground">Check out our setup checklist to configure your account.</p>
                    </div>
                    <Link
                        href="/checklist"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors whitespace-nowrap"
                    >
                        View Checklist
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
            </div>
        </div>
    );
}