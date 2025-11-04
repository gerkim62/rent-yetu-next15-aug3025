'use client';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { endUnitCharges } from '@/features/extra-charges/actions/end-unit-charges';
import { useAction } from 'next-safe-action/hooks';
import { ReactNode, useState } from 'react';
import { toast } from 'sonner';
import { Calendar } from '@/components/ui/calendar';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface EndUnitChargesDialogProps {
    unitId: number;
    unitName: string;
    activeChargesCount: number;
    children: ReactNode;
}

export function EndUnitChargesDialog({
    unitId,
    unitName,
    activeChargesCount,
    children,
}: EndUnitChargesDialogProps) {
    const [open, setOpen] = useState(false);
    const [endDate, setEndDate] = useState<Date | undefined>(new Date());

    const { execute, isExecuting } = useAction(endUnitCharges, {
        onSuccess: (result) => {
            if (result.data?.success) {
                toast.success(result.data.message);
                setOpen(false);
            } else {
                toast.error(result.data?.message || 'Failed to end charges');
            }
        },
        onError: () => {
            toast.error('An error occurred while ending charges');
        },
    });

    const handleSubmit = () => {
        if (!endDate) {
            toast.error('Please select an end date');
            return;
        }

        execute({
            unitId,
            endDate,
        });
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>End All Active Charges</DialogTitle>
                    <DialogDescription>
                        Set an end date for all {activeChargesCount} active{' '}
                        {activeChargesCount === 1 ? 'charge' : 'charges'} on unit &ldquo;{unitName}&rdquo;
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label>End Date</Label>
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    className={cn(
                                        'w-full justify-start text-left font-normal',
                                        !endDate && 'text-muted-foreground'
                                    )}
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {endDate ? (
                                        format(endDate, 'PPP')
                                    ) : (
                                        <span>Pick a date</span>
                                    )}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                    mode="single"
                                    selected={endDate}
                                    onSelect={setEndDate}
                                    initialFocus
                                />
                            </PopoverContent>
                        </Popover>
                        <p className="text-xs text-muted-foreground">
                            All active charges will be set to end on this date
                        </p>
                    </div>

                    <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3">
                        <p className="text-sm text-destructive">
                            <strong>Warning:</strong> This will set an end date for all{' '}
                            {activeChargesCount} active {activeChargesCount === 1 ? 'charge' : 'charges'}{' '}
                            on this unit. After this date, these charges will become inactive.
                        </p>
                    </div>
                </div>

                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => setOpen(false)}
                        disabled={isExecuting}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="destructive"
                        onClick={handleSubmit}
                        disabled={isExecuting || !endDate}
                    >
                        {isExecuting && (
                            <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                        )}
                        End All Charges
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
