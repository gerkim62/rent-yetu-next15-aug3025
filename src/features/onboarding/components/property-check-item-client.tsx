"use client";
import { useLocalStorage } from '@uidotdev/usehooks';
import { Check } from 'lucide-react';

interface Props {
    id: number;
    text: string;
    storageKey?: string;
}

export default function PropertyCheckItemClient({ id, text, storageKey = 'checkedItems' }: Props) {
    const [checkedItems, setCheckedItems] = useLocalStorage<Record<number, boolean>>(storageKey, {});
    const checked = !!checkedItems[id];

    const toggle = () => {
        setCheckedItems(prev => ({
            ...prev,
            [id]: !prev[id]
        }));
    };

    return (
        <>
            <button
                onClick={toggle}
                className={`flex-shrink-0 w-5 h-5 sm:w-6 sm:h-6 rounded border-2 flex items-center justify-center transition-all focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${checked ? 'bg-primary border-primary' : 'border-input bg-background'
                    }`}
                aria-label={`Mark "${text}" as ${checked ? 'incomplete' : 'complete'}`}>
                {checked && (
                    <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary-foreground" strokeWidth={3} />
                )}
            </button>

            <div className="flex-1 min-w-0">
                <span className={`text-sm sm:text-base transition-all ${checked ? 'text-muted-foreground line-through' : 'text-foreground'
                    }`}>
                    {text}
                </span>
            </div>
        </>
    );
}
