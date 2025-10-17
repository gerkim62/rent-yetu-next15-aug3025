"use client";
import { useLocalStorage } from '@uidotdev/usehooks';

interface Props {
  totalCount: number;
  storageKey?: string;
}

export default function PropertyChecklistProgressClient({ totalCount, storageKey = 'checkedItems' }: Props) {
  const [checkedItems] = useLocalStorage<Record<number, boolean>>(storageKey, {});

  const completedCount = Object.values(checkedItems || {}).filter(Boolean).length;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
        <span className="font-medium">Progress</span>
        <span>{completedCount} of {totalCount} completed</span>
      </div>
      <div className="w-full bg-secondary rounded-full h-2.5">
        <div
          className="bg-primary h-2.5 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
