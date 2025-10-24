"use client";

import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { retryAllFailedSms } from "@/features/sms/actions/retry-all-failed-sms";
import { getReadableActionResult } from "@/lib/safe-action";
import { RotateCcw, CheckCircle, AlertTriangle } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import {  useSearchParams } from "next/navigation";
import { useRouter } from "nextjs-toploader/app";

interface SmsFiltersProps {
    hasFailedMessages: boolean;
    totalMessages: number;
    failedCount: number;
    sentCount: number;
}

export function SmsFilters({
    hasFailedMessages,
    totalMessages,
    failedCount,
    sentCount,
}: SmsFiltersProps) {
    const [isRetryingAll, startTransition] = useTransition();
    const router = useRouter();
    const searchParams = useSearchParams();

    const currentStatus = searchParams.get("status") || "all";

    const handleStatusChange = (status: string) => {
        const params = new URLSearchParams(searchParams);
        if (status === "all") {
            params.delete("status");
        } else {
            params.set("status", status);
        }
        params.delete("page"); // Reset to first page when changing filters
        router.push(`/sms?${params.toString()}`);
    };

    const handleRetryAll = () => {
        startTransition(async () => {
            const result = await retryAllFailedSms();
            const readableResult = getReadableActionResult(result);

            if (readableResult.success) {
                toast.success(readableResult.message);
                router.refresh(); // Refresh the page to show updated data
            } else {
                toast.error(readableResult.message || "Failed to retry messages");
            }
        });
    };

    return (
        <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <Tabs value={currentStatus} onValueChange={handleStatusChange}>
                <TabsList>
                    <TabsTrigger value="all" className="flex items-center gap-2">
                        All
                        <span className="bg-muted text-muted-foreground px-1.5 py-0.5 rounded text-xs">
                            {totalMessages}
                        </span>
                    </TabsTrigger>
                    <TabsTrigger value="sent" className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4" />
                        Sent
                        <span className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 px-1.5 py-0.5 rounded text-xs">
                            {sentCount}
                        </span>
                    </TabsTrigger>
                    <TabsTrigger value="failed" className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" />
                        Failed
                        <span className="bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300 px-1.5 py-0.5 rounded text-xs">
                            {failedCount}
                        </span>
                    </TabsTrigger>
                </TabsList>
            </Tabs>

            {hasFailedMessages && (
                <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRetryAll}
                    disabled={isRetryingAll}
                    className="border-destructive/50 text-destructive hover:bg-destructive/10"
                >
                    <RotateCcw className={`w-4 h-4 mr-2 ${isRetryingAll ? 'animate-spin' : ''}`} />
                    {isRetryingAll ? 'Retrying All...' : `Retry All (${failedCount})`}
                </Button>
            )}
        </div>
    );
}