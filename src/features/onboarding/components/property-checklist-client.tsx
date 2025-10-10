"use client";
import { useLocalStorage } from '@uidotdev/usehooks';
import { Check, ChevronRight } from 'lucide-react';

interface ChecklistItem {
    id: number;
    text: string;
    link: string;
}

export default function PropertyChecklistClient() {
    const [checkedItems, setCheckedItems] = useLocalStorage<Record<number, boolean>>("checkedItems", {});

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
        { id: 10, text: 'Check Activity Logs', link: '/activity-logs' }
    ];

    const toggleItem = (id: number): void => {
        setCheckedItems(prev => ({
            ...prev,
            [id]: !prev[id]
        }));
    };

    const completedCount = Object.values(checkedItems).filter(Boolean).length;
    const totalCount = checklistItems.length;
    const progress = (completedCount / totalCount) * 100;

    return (
        <div className="min-h-full bg-background sm:p-6 lg:p-8">
            <div className="">
                <div className="bg-card rounded-xl sm:shadow-sm sm:border overflow-hidden">
                    <div className="sm:p-6 lg:p-8">
                        <div className="mb-6">
                            <h1 className="text-xl sm:text-2xl font-semibold text-foreground mb-2">
                                Getting Started Checklist
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Complete these steps to set up your property management system
                            </p>
                        </div>

                        <div className="mb-6">
                            <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
                                <span className="font-medium">Progress</span>
                                <span>{completedCount} of {totalCount} completed</span>
                            </div>
                            <div className="w-full bg-secondary rounded-full h-2.5">
                                <div
                                    className="bg-primary h-2.5 rounded-full transition-all duration-500 ease-out"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                        </div>

                        <div className="space-y-3">
                            {checklistItems.map((item) => (
                                <div
                                    key={item.id}
                                    className="group relative flex items-center gap-3 p-3 sm:p-4 rounded-lg border bg-card hover:bg-accent transition-all"
                                >
                                    <button
                                        onClick={() => toggleItem(item.id)}
                                        className={`flex-shrink-0 w-5 h-5 sm:w-6 sm:h-6 rounded border-2 flex items-center justify-center transition-all focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${
                                            checkedItems[item.id]
                                                ? 'bg-primary border-primary'
                                                : 'border-input bg-background'
                                        }`}
                                        aria-label={`Mark "${item.text}" as ${checkedItems[item.id] ? 'incomplete' : 'complete'}`}
                                    >
                                        {checkedItems[item.id] && (
                                            <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary-foreground" strokeWidth={3} />
                                        )}
                                    </button>
                                    
                                    <div className="flex-1 min-w-0">
                                        <span className={`text-sm sm:text-base transition-all ${
                                            checkedItems[item.id]
                                                ? 'text-muted-foreground line-through'
                                                : 'text-foreground'
                                        }`}>
                                            {item.text}
                                        </span>
                                    </div>

                                    <a
                                        href={item.link}
                                        className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 text-xs sm:text-sm font-medium text-primary hover:bg-accent rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                                        onClick={(e) => e.preventDefault()}
                                    >
                                        <span className="hidden xs:inline">Go</span>
                                        <ChevronRight className="w-4 h-4" />
                                    </a>
                                </div>
                            ))}
                        </div>

                        {completedCount === totalCount && (
                            <div className="mt-6 p-4 bg-primary/10 border border-primary/20 rounded-lg">
                                <p className="text-sm sm:text-base text-foreground font-medium text-center">
                                    🎉 Congratulations! You&apos;ve completed all the setup steps.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}