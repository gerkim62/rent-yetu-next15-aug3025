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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { updateUnitChargesPrices } from '@/features/extra-charges/actions/update-unit-charges-prices';
import { formatCurrency } from '@/lib/format';
import { useAction } from 'next-safe-action/hooks';
import { ReactNode, useEffect, useState } from 'react';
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

interface UpdateUnitChargesPriceDialogProps {
    unitId: number;
    unitName: string;
    charges: Array<{
        id: number;
        name: string;
        currentAmount: number;
    }>;
    children: ReactNode;
}

export function UpdateUnitChargesPriceDialog({
    unitId,
    unitName,
    charges,
    children,
}: UpdateUnitChargesPriceDialogProps) {
    const [open, setOpen] = useState(false);
    const [prices, setPrices] = useState<Record<number, string>>({});
    const [effectiveDate, setEffectiveDate] = useState<Date>(new Date());

    const { execute, isExecuting } = useAction(updateUnitChargesPrices, {
        onSuccess: (result) => {
            if (result.data?.success) {
                toast.success(result.data.message);
                setOpen(false);
            } else {
                toast.error(result.data?.message || 'Failed to update prices');
            }
        },
        onError: () => {
            toast.error('An error occurred while updating prices');
        },
    });

    useEffect(() => {
        if (!(open && charges.length > 0 && Object.keys(prices).length === 0)) {
            return;
        }

        // Initialize prices with current amounts - defer to next tick
        const timeoutId = setTimeout(() => {
            const initialPrices: Record<number, string> = {};
            charges.forEach((c) => {
                initialPrices[c.id] = c.currentAmount.toString();
            });
            setPrices(initialPrices);
        }, 0);
        
        return () => {
            clearTimeout(timeoutId);
        };
    }, [open, charges, prices]);

    const handleSubmit = () => {
        const updates = Object.entries(prices)
            .map(([id, amount]) => ({
                unitExtraChargeId: Number(id),
                newAmount: Number(amount),
            }))
            .filter((update) => {
                const charge = charges.find((c) => c.id === update.unitExtraChargeId);
                return charge && update.newAmount !== charge.currentAmount && update.newAmount > 0;
            });

        if (updates.length === 0) {
            toast.error('No valid price changes detected');
            return;
        }

        execute({
            unitId,
            charges: updates,
            effectiveDate,
        });
    };

    const hasChanges = Object.entries(prices).some(([id, amount]) => {
        const charge = charges.find((c) => c.id === Number(id));
        return charge && Number(amount) !== charge.currentAmount;
    });

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Update All Charge Prices</DialogTitle>
                    <DialogDescription>
                        Update prices for all charges assigned to unit &ldquo;{unitName}&rdquo;
                    </DialogDescription>
                </DialogHeader>

                {charges.length === 0 ? (
                    <div className="py-8 text-center text-muted-foreground">
                        No charges found for this unit
                    </div>
                ) : (
                    <div className="space-y-6 py-4">
                        <div className="space-y-2">
                            <Label>Effective Date</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        className={cn(
                                            'w-full justify-start text-left font-normal',
                                            !effectiveDate && 'text-muted-foreground'
                                        )}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {effectiveDate ? (
                                            format(effectiveDate, 'PPP')
                                        ) : (
                                            <span>Pick a date</span>
                                        )}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar
                                        mode="single"
                                        selected={effectiveDate}
                                        onSelect={(date) => date && setEffectiveDate(date)}
                                        initialFocus
                                    />
                                </PopoverContent>
                            </Popover>
                            <p className="text-xs text-muted-foreground">
                                Date when the new prices will take effect
                            </p>
                        </div>

                        <div className="space-y-4">
                            <Label className="text-base font-semibold">
                                Charges ({charges.length})
                            </Label>
                            {charges.map((charge) => (
                                <div
                                    key={charge.id}
                                    className="space-y-2 rounded-lg border p-4"
                                >
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="font-medium">{charge.name}</p>
                                            <p className="text-xs text-muted-foreground">
                                                Current: {formatCurrency(charge.currentAmount, 'Ksh')}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <Label htmlFor={`price-${charge.id}`}>
                                            New Amount (Ksh)
                                        </Label>
                                        <Input
                                            id={`price-${charge.id}`}
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={prices[charge.id] || ''}
                                            onChange={(e) =>
                                                setPrices((prev) => ({
                                                    ...prev,
                                                    [charge.id]: e.target.value,
                                                }))
                                            }
                                            placeholder="Enter new amount"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <DialogFooter>
                    <Button
                        variant="outline"
                        onClick={() => setOpen(false)}
                        disabled={isExecuting}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={isExecuting || !hasChanges}
                    >
                        {isExecuting && (
                            <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                        )}
                        Update Prices
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
