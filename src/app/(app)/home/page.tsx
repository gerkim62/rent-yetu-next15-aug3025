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
    Folder,
    HistoryIcon,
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
    { title: "Rent Payments", href: "/payments", description: "View and Record tenant payments", icon: CreditCard, category: "financial", accent: "from-amber-500 to-orange-500" },
    { title: "Manage Rent", href: "/rent", description: "View and Manage rent amounts", icon: DollarSign, category: "financial", accent: "from-green-500 to-emerald-500" },
    { title: "Subscription", href: "/subscription", description: "Manage your subscription and SMS balance.", icon: Crown, category: "admin", accent: "from-yellow-500 to-amber-500" },
    { title: "Extra Charges", href: "/extra-charges", description: "Manage additional charges for units.", icon: Receipt, category: "financial", accent: "from-purple-500 to-violet-500" },
    { title: "Discounts", href: "/discounts", description: "Manage tenant discounts and concessions.", icon: Percent, category: "financial", accent: "from-fuchsia-500 to-pink-500" },
    { title: "Expenses", href: "/expenses", description: "Track property expenses and their costs.", icon: Receipt, category: "operations", accent: "from-red-500 to-pink-500" },
    { title: "Maintenance", href: "/maintenance-requests", description: "Track maintenance requests and costs.", icon: Wrench, category: "operations", accent: "from-orange-500 to-red-500" },
    { title: "Communications", href: "/sms", description: "Send SMS updates to tenants.", icon: MessageSquare, category: "operations", accent: "from-sky-500 to-blue-500" },
    { title: "Documents", href: "/documents", description: "Manage property documents and files.", icon: Folder, category: "operations", accent: "from-blue-500 to-indigo-500" },
    { title: "Activity Log", href: "/activity-log", description: "Audit trail for important activities in the system.", icon: HistoryIcon, category: "admin", accent: "from-slate-500 to-gray-500" },
    { title: "Access Control", href: "/access-control", description: "Invite users (e.g caretaker) and configure their permissions.", icon: Shield, category: "admin", accent: "from-indigo-500 to-blue-500" },
    { title: "Settings", href: "/settings", description: "Configure application preferences and account settings.", icon: Settings, category: "admin", accent: "from-gray-500 to-slate-500" },
];

type Category = "core" | "financial" | "operations" | "admin";

const categoryLabels = {
    core: { label: "Management", icon: HomeIcon },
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

    const categories: Category[] = ['core', 'financial', 'operations', 'admin'];

    return (
        <div className="space-y-5 pb-8">
            {/* Compact Hero Section */}
            <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary/10 via-primary/5 to-background border border-primary/20 p-4 md:p-5">
                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="space-y-1">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-medium">
                            <Image
                                alt="RentYetu Logo"
                                width={12}
                                height={12}
                                src={"/logo.png"} className="h-3 w-3" />
                            <span>{app.name}</span>
                        </div>
                        <h1 className="text-lg sm:text-xl md:text-2xl font-bold tracking-tight">
                            {firstName ? (
                                <>Hey {firstName}, <span className="text-muted-foreground font-normal">let&apos;s manage your properties</span></>
                            ) : (
                                <>Welcome to <span className="text-primary">{app.name}</span></>
                            )}
                        </h1>
                    </div>
                    <Link
                        href="/checklist"
                        className="inline-flex items-center gap-1 text-primary text-xs font-medium hover:text-primary/80 transition-colors sm:gap-1.5 sm:px-3 sm:py-1.5 sm:rounded-lg sm:bg-primary sm:text-primary-foreground sm:hover:bg-primary/90 self-start sm:self-auto"
                    >
                        View Setup Checklist
                        <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                    </Link>
                </div>
                <div className="absolute top-0 right-0 w-32 h-32 md:w-40 md:h-40 bg-primary/5 rounded-full blur-3xl" />
            </div>

            {/* Compact Grouped Navigation Cards */}
            <div className="space-y-5">
                {categories.map((category) => {
                    const CategoryIcon = categoryLabels[category].icon;
                    return (
                        <div key={category} className="space-y-2.5">
                            {/* Compact Category Header */}
                            <div className="flex items-center gap-2">
                                <CategoryIcon className="h-4 w-4 text-muted-foreground" />
                                <h2 className="text-sm font-semibold">{categoryLabels[category].label}</h2>
                            </div>

                            {/* Compact Cards Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                                {groupedSections[category].map((section) => (
                                    <Link
                                        key={section.title}
                                        href={section.href}
                                        className="group relative overflow-hidden rounded-lg border bg-card hover:shadow-md hover:shadow-primary/5 hover:border-primary/30 transition-all duration-300"
                                    >
                                        <div className={`absolute inset-0 bg-gradient-to-br ${section.accent} opacity-0 group-hover:opacity-5 transition-opacity`} />

                                        <div className="relative p-3.5 flex items-start gap-3 h-full">
                                            {/* Compact Icon */}
                                            <div className="relative shrink-0">
                                                <div className={`absolute inset-0 bg-gradient-to-br ${section.accent} opacity-10 blur-lg group-hover:opacity-20 transition-opacity`} />
                                                <div className={`relative inline-flex p-2 rounded-lg bg-gradient-to-br ${section.accent} text-white`}>
                                                    <section.icon className="h-4 w-4" />
                                                </div>
                                            </div>

                                            {/* Compact Content */}
                                            <div className="flex-1 min-w-0 space-y-0.5">
                                                <div className="flex items-center justify-between gap-2">
                                                    <h3 className="font-semibold text-sm group-hover:text-primary transition-colors truncate">
                                                        {section.title}
                                                    </h3>
                                                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground shrink-0 sm:opacity-0 sm:-translate-x-1 sm:group-hover:opacity-100 sm:group-hover:translate-x-0 transition-all" />
                                                </div>
                                                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                                                    {section.description}
                                                </p>
                                            </div>
                                        </div>

                                        <div className={`h-0.5 bg-gradient-to-r ${section.accent} transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left`} />
                                    </Link>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}