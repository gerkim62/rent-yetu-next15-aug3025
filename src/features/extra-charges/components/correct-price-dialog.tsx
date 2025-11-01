"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAction } from "next-safe-action/hooks";
import { toast } from "sonner";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { LoadingSwap } from "@/components/ui/loading-swap";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { NumberInput } from "@/components/ui/number-input";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { formatDate } from "@/lib/format";
import { z } from "zod";
import { correctPriceRecord } from "../actions/correct-price-record";

const schema = z.object({
    amount: z.number().positive("Amount must be greater than 0"),
});

type FormInput = z.infer<typeof schema>;

interface CorrectPriceDialogProps {
    children: React.ReactNode;
    priceRecord: {
        id: number;
        amount: number;
        effectiveSince: Date;
        effectiveUntil: Date | null;
        isActive: boolean;
    };
    chargeName: string;
    unitName: string;
    onSuccess?: () => void;
}

export function CorrectPriceDialog({
    children,
    priceRecord,
    chargeName,
    unitName,
    onSuccess,
}: CorrectPriceDialogProps) {
    const [open, setOpen] = React.useState(false);

    const form = useForm<FormInput>({
        resolver: zodResolver(schema),
        defaultValues: {
            amount: priceRecord.amount,
        },
    });

    // Use the actual correction action
    const { execute, status } = useAction(correctPriceRecord, {
        onSuccess: ({ data }) => {
            if (data?.success) {
                toast.success(data.message || "Price record corrected successfully");
                setOpen(false);
                form.reset();
                onSuccess?.();
            } else {
                toast.error(data?.message ?? "Failed to correct price");
            }
        },
        onError: ({ error }) => {
            console.error(error);
            const errorMessage = typeof error.serverError === "string" 
                ? error.serverError 
                : "Failed to correct price";
            toast.error(errorMessage);
        },
    });

    const onSubmit = async (data: FormInput) => {
        execute({
            priceRecordId: String(priceRecord.id),
            amount: data.amount,
        });
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Correct Historical Price Amount</DialogTitle>
                    <DialogDescription>
                        Fix an error in the price amount for {chargeName} on {unitName}
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>
                                This action corrects a mistake in a historical price record. Use this only when a price amount was entered incorrectly. Dates cannot be changed to prevent gaps or overlaps.
                            </AlertDescription>
                        </Alert>

                        <div className="space-y-2">
                            <Label>Effective From</Label>
                            <Input
                                type="text"
                                value={formatDate(priceRecord.effectiveSince)}
                                disabled
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Effective Until</Label>
                            <Input
                                type="text"
                                value={
                                    priceRecord.effectiveUntil
                                        ? formatDate(priceRecord.effectiveUntil)
                                        : "Unspecified"
                                }
                                disabled
                            />
                        </div>

                        {priceRecord.isActive && (
                            <Alert>
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription>
                                    This is the currently active price record.
                                </AlertDescription>
                            </Alert>
                        )}

                        <FormField
                            control={form.control}
                            name="amount"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Amount (Ksh)</FormLabel>
                                    <FormControl>
                                        <NumberInput
                                            placeholder="Enter amount"
                                            value={field.value}
                                            onChange={field.onChange}
                                            min={0}
                                            step={0.01}
                                            autoFocus
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setOpen(false)}
                                disabled={status === "executing"}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={status === "executing"}>
                                <LoadingSwap isLoading={status === "executing"}>Correct Amount</LoadingSwap>
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
