import { ClientOnly } from '@/components/client-only';
import PropertyCheckItemClient from '@/features/onboarding/components/property-check-item-client';
import PropertyChecklistProgressClient from '@/features/onboarding/components/property-checklist-progress-client';
import { ChevronRight } from 'lucide-react';

interface ChecklistItem {
    id: number;
    text: string;
    link: string;
}

export default function PropertyChecklist() {
    const checklistItems: ChecklistItem[] = [
        { id: 1, text: 'Add Property', link: '/properties' },
        { id: 2, text: 'Add Unit', link: '/units' },
        { id: 3, text: 'Add Tenant', link: '/tenants' },
        { id: 4, text: 'Add Tenant Payment', link: '/payments' },
        { id: 5, text: 'Explore Property Expense Page', link: '/expenses' },
        { id: 6, text: 'Explore Maintenance Requests Page', link: '/maintenance-requests' },
        { id: 7, text: 'View/Explore Send SMS to Tenant', link: '/sms' },
        { id: 8, text: 'Explore Tenant Discount Page', link: '/discounts' },
        { id: 9, text: 'Invite People (e.g., Caretaker) to Workspace', link: '/access-control' },
        { id: 10, text: 'Check Activity Logs', link: '/activity-log' }
    ];

    return (
        <div className="min-h-full bg-background">
            <div className="">
                <div className="bg-card rounded-xl sm:shadow-sm sm:border overflow-hidden">
                    <div className="p-4 sm:p-6 lg:p-8">
                        <div className="mb-6">
                            <h1 className="text-xl sm:text-2xl font-semibold text-foreground mb-2">
                                Getting Started Checklist
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Complete these steps to set up your property management system
                            </p>
                        </div>

                        {/* Progress (hydrated client component) */}
                        <ClientOnly fallBack={
                            <div className="mb-6">
                                <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
                                    <span className="font-medium">Progress</span>
                                    <span>—</span>
                                </div>
                                <div className="w-full bg-secondary rounded-full h-2.5">
                                    <div className="bg-primary h-2.5 rounded-full" style={{ width: `0%` }} />
                                </div>
                            </div>
                        }>
                            <PropertyChecklistProgressClient totalCount={checklistItems.length} />
                        </ClientOnly>

                        <div className="space-y-3">
                            {checklistItems.map((item) => (
                                <div
                                    key={item.id}
                                    className="group relative flex items-center gap-3 p-3 sm:p-4 rounded-lg border bg-card hover:bg-accent transition-all"
                                >
                                    <ClientOnly fallBack={
                                        <>
                                            <div className="flex-shrink-0 w-5 h-5 sm:w-6 sm:h-6 rounded border-2 flex items-center justify-center border-input bg-background" />
                                            <div className="flex-1 min-w-0">
                                                <span className={`text-sm sm:text-base text-foreground`}>
                                                    {item.text}
                                                </span>
                                            </div>
                                        </>
                                    }>
                                        <PropertyCheckItemClient id={item.id} text={item.text} />
                                    </ClientOnly>

                                    <a
                                        href={item.link}
                                        className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 text-xs sm:text-sm font-medium text-primary hover:bg-accent rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                                    >
                                        <span className="hidden xs:inline">Go</span>
                                        <ChevronRight className="w-4 h-4" />
                                    </a>
                                </div>
                            ))}
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}
