"use client";
import { useLocalStorage } from '@uidotdev/usehooks';
import { Check } from 'lucide-react';

interface ChecklistItem {
    id: number;
    text: string;
}

export default function PropertyChecklistClient() {
    const [checkedItems, setCheckedItems] = useLocalStorage<Record<number, boolean>>("checkedItems", {});


    const checklistItems: ChecklistItem[] = [
        { id: 1, text: 'Add Property' },
        { id: 2, text: 'Add Unit' },
        { id: 3, text: 'Add Tenant' },
        { id: 4, text: 'Add Tenant Payment' },
        { id: 5, text: 'Explore Property Expense Page' },
        { id: 6, text: 'Explore Maintenance Requests Page' },
        { id: 7, text: 'View/Explore Send SMS to Tenant' },
        { id: 8, text: 'Explore Tenant Discount Page' },
        { id: 9, text: 'Invite People (e.g., Caretaker) to Workspace' },
        { id: 10, text: 'Check Activity Logs' }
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
        <div className="min-h-screen bg-background">
            <div className="mx-auto">
                <div className="bg-card rounded-lg border shadow-sm p-6">
                    <div className="mb-6">
                        <h1 className="text-2xl font-semibold text-foreground mb-2">
                            Getting Started Checklist
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Complete these steps to set up your property management system
                        </p>
                    </div>

                    <div className="mb-6">
                        <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
                            <span>Progress</span>
                            <span>{completedCount} of {totalCount} completed</span>
                        </div>
                        <div className="w-full bg-secondary rounded-full h-2">
                            <div
                                className="bg-primary h-2 rounded-full transition-all duration-300"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        {checklistItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => toggleItem(item.id)}
                                className="w-full flex items-start gap-3 p-4 rounded-lg border bg-card hover:bg-accent transition-colors text-left"
                            >
                                <div className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${checkedItems[item.id]
                                    ? 'bg-primary border-primary'
                                    : 'border-input'
                                    }`}>
                                    {checkedItems[item.id] && (
                                        <Check className="w-3.5 h-3.5 text-primary-foreground" />
                                    )}
                                </div>
                                <div className="flex-1">
                                    <span className={`text-sm ${checkedItems[item.id]
                                        ? 'text-muted-foreground line-through'
                                        : 'text-foreground'
                                        }`}>
                                        {item.text}
                                    </span>
                                </div>
                            </button>
                        ))}
                    </div>

                    {completedCount === totalCount && (
                        <div className="mt-6 p-4 bg-primary/10 border border-primary/20 rounded-lg">
                            <p className="text-sm text-foreground font-medium text-center">
                                🎉 Congratulations! You&apos;ve completed all the setup steps.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}