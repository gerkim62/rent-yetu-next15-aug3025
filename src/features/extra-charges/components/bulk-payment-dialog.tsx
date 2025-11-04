"use client";

import { useState } from "react";
import { useAction } from "next-safe-action/hooks";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PaymentMethod } from "@prisma/client";
import { toast } from "sonner";
import { Plus, Trash2, DollarSign } from "lucide-react";
import { DateTimePicker } from "@/components/ui/datetime-picker";
import { recordBulkExtraChargePayments } from "../actions/record-bulk-payments";

interface BulkPaymentItem {
    id: string;
    unitExtraChargeId: number | null;
    amount: string;
    paidAt: Date;
    method: PaymentMethod;
    reference: string;
    description: string;
}

interface ChargeOption {
    id: number;
    name: string;
    unit: {
        id: number;
        name: string;
        propertyName: string;
    };
    currentAmount: number;
}

interface BulkPaymentDialogProps {
    children?: React.ReactNode;
    charges: ChargeOption[];
    onSuccess?: () => void;
}

export function BulkPaymentDialog({
    children,
    charges,
    onSuccess,
}: BulkPaymentDialogProps) {
    const [open, setOpen] = useState(false);
    const [payments, setPayments] = useState<BulkPaymentItem[]>([
        {
            id: crypto.randomUUID(),
            unitExtraChargeId: null,
            amount: "",
            paidAt: new Date(),
            method: PaymentMethod.CASH,
            reference: "",
            description: "",
        },
    ]);

    const { execute, isPending } = useAction(recordBulkExtraChargePayments, {
        onSuccess: (result) => {
            if (result.data?.success) {
                const payload = result.data.payload;
                const { failed } = payload;

                if (failed.length > 0) {
                    toast.warning(result.data.message, {
                        description: `Failed: ${failed.map((f) => `${f.chargeName} (${f.unitName}) - ${f.reason}`).join(", ")}`,
                    });
                } else {
                    toast.success(result.data.message);
                }

                setOpen(false);
                setPayments([
                    {
                        id: crypto.randomUUID(),
                        unitExtraChargeId: null,
                        amount: "",
                        paidAt: new Date(),
                        method: PaymentMethod.CASH,
                        reference: "",
                        description: "",
                    },
                ]);
                onSuccess?.();
            } else {
                toast.error(result.data?.message || "Failed to record payments");
            }
        },
        onError: () => {
            toast.error("An error occurred while recording payments");
        },
    });

    const addPayment = () => {
        setPayments([
            ...payments,
            {
                id: crypto.randomUUID(),
                unitExtraChargeId: null,
                amount: "",
                paidAt: new Date(),
                method: PaymentMethod.CASH,
                reference: "",
                description: "",
            },
        ]);
    };

    const removePayment = (id: string) => {
        if (payments.length === 1) return;
        setPayments(payments.filter((p) => p.id !== id));
    };

    const updatePayment = (id: string, updates: Partial<BulkPaymentItem>) => {
        setPayments(
            payments.map((p) => (p.id === id ? { ...p, ...updates } : p))
        );
    };

    const handleSubmit = () => {
        // Validate all payments
        const validPayments = payments.filter(
            (p) => p.unitExtraChargeId && p.amount && parseFloat(p.amount) > 0
        );

        if (validPayments.length === 0) {
            toast.error("Please add at least one valid payment");
            return;
        }

        execute({
            payments: validPayments.map((p) => {
                if (p.unitExtraChargeId === null) {
                    throw new Error("Invalid payment: missing unitExtraChargeId");
                }
                return {
                    unitExtraChargeId: p.unitExtraChargeId,
                    amount: parseFloat(p.amount),
                    paidAt: p.paidAt,
                    method: p.method,
                    reference: p.reference || undefined,
                    description: p.description || undefined,
                };
            }),
        });
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {children || (
                    <Button>
                        <DollarSign className="mr-2 h-4 w-4" />
                        Record Bulk Payments
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Record Bulk Payments</DialogTitle>
                    <DialogDescription>
                        Record multiple extra charge payments at once. Each payment will be
                        recorded for the current tenant of the selected unit.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    {payments.map((payment, index) => {
                        const selectedCharge = charges.find(
                            (c) => c.id === payment.unitExtraChargeId
                        );

                        return (
                            <div
                                key={payment.id}
                                className="p-4 border rounded-lg space-y-4 relative"
                            >
                                <div className="flex items-center justify-between">
                                    <h4 className="font-semibold">Payment #{index + 1}</h4>
                                    {payments.length > 1 && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => removePayment(payment.id)}
                                            className="h-8 w-8 p-0"
                                        >
                                            <Trash2 className="h-4 w-4 text-destructive" />
                                        </Button>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    {/* Charge Selection */}
                                    <div className="col-span-2 space-y-2">
                                        <Label>Extra Charge *</Label>
                                        <Select
                                            value={payment.unitExtraChargeId?.toString() || ""}
                                            onValueChange={(value) =>
                                                updatePayment(payment.id, {
                                                    unitExtraChargeId: parseInt(value),
                                                    amount: charges.find((c) => c.id === parseInt(value))
                                                        ?.currentAmount.toString() || payment.amount,
                                                })
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select charge" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {charges.map((charge) => (
                                                    <SelectItem key={charge.id} value={charge.id.toString()}>
                                                        {charge.name} - {charge.unit.propertyName} / {charge.unit.name} (Ksh{" "}
                                                        {charge.currentAmount.toFixed(2)})
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    {/* Amount */}
                                    <div className="space-y-2">
                                        <Label>Amount (Ksh) *</Label>
                                        <Input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={payment.amount}
                                            onChange={(e) =>
                                                updatePayment(payment.id, { amount: e.target.value })
                                            }
                                            placeholder={
                                                selectedCharge
                                                    ? `${selectedCharge.currentAmount.toFixed(2)}`
                                                    : "0.00"
                                            }
                                        />
                                    </div>

                                    {/* Payment Date & Time */}
                                    <div className="space-y-2">
                                        <Label>Payment Date & Time *</Label>
                                        <DateTimePicker
                                            date={payment.paidAt}
                                            setDate={(date: Date) =>
                                                updatePayment(payment.id, { paidAt: date || new Date() })
                                            }
                                        />
                                    </div>

                                    {/* Payment Method */}
                                    <div className="space-y-2">
                                        <Label>Payment Method *</Label>
                                        <Select
                                            value={payment.method}
                                            onValueChange={(value: string) => {
                                                const paymentMethodValues = Object.values(PaymentMethod);
                                                const validMethod = paymentMethodValues.find(pm => pm === value);
                                                if (validMethod) {
                                                    updatePayment(payment.id, { method: validMethod });
                                                }
                                            }}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.values(PaymentMethod).map((method) => (
                                                    <SelectItem key={method} value={method}>
                                                        {method.replace(/_/g, " ")}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    {/* Reference */}
                                    <div className="space-y-2">
                                        <Label>Reference (Optional)</Label>
                                        <Input
                                            value={payment.reference}
                                            onChange={(e) =>
                                                updatePayment(payment.id, { reference: e.target.value })
                                            }
                                            placeholder="e.g., Transaction ID"
                                        />
                                    </div>

                                    {/* Description */}
                                    <div className="col-span-2 space-y-2">
                                        <Label>Description (Optional)</Label>
                                        <Textarea
                                            value={payment.description}
                                            onChange={(e) =>
                                                updatePayment(payment.id, { description: e.target.value })
                                            }
                                            placeholder="Additional notes..."
                                            rows={2}
                                        />
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    <Button
                        type="button"
                        variant="outline"
                        onClick={addPayment}
                        className="w-full"
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Another Payment
                    </Button>
                </div>

                <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setOpen(false)}>
                        Cancel
                    </Button>
                    <Button onClick={handleSubmit} disabled={isPending}>
                        {isPending ? "Recording..." : `Record ${payments.length} Payment(s)`}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
