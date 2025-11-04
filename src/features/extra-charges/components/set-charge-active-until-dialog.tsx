'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { DatePicker } from '@/components/date-picker';
import { useAction } from 'next-safe-action/hooks';
import { setChargeActiveUntil } from '@/features/extra-charges/actions/toggle-charge-active-status';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

const formSchema = z.object({
    activeUntil: z.date().nullable(),
});

type FormValues = z.infer<typeof formSchema>;

interface SetChargeActiveUntilDialogProps {
    children: React.ReactNode;
    unitExtraChargeId: number;
    chargeName: string;
    unitName: string;
    currentActiveUntil?: Date | null;
}

export function SetChargeActiveUntilDialog({
    children,
    unitExtraChargeId,
    chargeName,
    unitName,
    currentActiveUntil,
}: SetChargeActiveUntilDialogProps) {
    const [open, setOpen] = useState(false);

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            activeUntil: currentActiveUntil ?? null,
        },
    });

    const { executeAsync, isExecuting } = useAction(setChargeActiveUntil, {
        onSuccess: ({ data }) => {
            if (data?.success) {
                toast.success(data.message);
                setOpen(false);
                form.reset();
            } else {
                toast.error(data?.message || 'Failed to update charge status');
            }
        },
        onError: ({ error }) => {
            toast.error(error.serverError || 'An error occurred');
        },
    });

    const onSubmit = async (values: FormValues) => {
        await executeAsync({
            unitExtraChargeId,
            activeUntil: values.activeUntil,
        });
    };

    const handleOpenChange = (newOpen: boolean) => {
        if (!isExecuting) {
            setOpen(newOpen);
            if (!newOpen) {
                form.reset();
            }
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <div onClick={() => setOpen(true)}>{children}</div>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Set Charge End Date</DialogTitle>
                    <DialogDescription>
                        Set when to stop charging &ldquo;{chargeName}&rdquo; for unit &ldquo;{unitName}&rdquo;. Leave empty to keep charging indefinitely.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <FormField
                            control={form.control}
                            name="activeUntil"
                            render={({ field }) => (
                                <FormItem className="flex flex-col">
                                    <FormLabel>End Date</FormLabel>
                                    <FormControl>
                                        <DatePicker
                                            date={field.value === null ? undefined : field.value}
                                            onDateChange={(date) => field.onChange(date ?? null)}
                                            placeholder="Select end date"
                                        />
                                    </FormControl>
                                    <FormDescription>
                                        The charge will stop being applied after this date. Leave empty to keep it active indefinitely.
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => handleOpenChange(false)}
                                disabled={isExecuting}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => {
                                    form.setValue('activeUntil', null);
                                    form.handleSubmit(onSubmit)();
                                }}
                                disabled={isExecuting}
                            >
                                {isExecuting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Keep Active
                            </Button>
                            <Button type="submit" disabled={isExecuting}>
                                {isExecuting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Save
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
