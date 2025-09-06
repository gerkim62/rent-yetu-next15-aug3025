"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useAction } from "next-safe-action/hooks";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { NumberInput } from "@/components/ui/number-input";
import {
  Credenza,
  CredenzaTrigger,
  CredenzaContent,
  CredenzaHeader,
  CredenzaTitle,
  CredenzaDescription,
  CredenzaBody,
  CredenzaFooter,
  CredenzaClose,
} from "@/components/credenza";
import { toast } from "sonner";
import { addPayment } from "../actions/add-payment";
import { editPayment } from "../actions/edit-payment";
import { PaymentMethod } from "@/prisma.gen/enums";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface TenancyOption {
  id: number;
  label: string; // e.g., "Tenant — Property / Unit"
}

interface PaymentShape {
  id: number;
  amount: number;
  paidAt: Date | string;
  method: keyof typeof PaymentMethod;
  description?: string | null;
  reference?: string | null;
  tenancyId: number;
}

interface UpsertPaymentModalProps {
  children: React.ReactNode;
  payment?: PaymentShape | null;
  tenancies: TenancyOption[];
}

const upsertPaymentSchema = z.object({
  id: z.number().int().positive().optional(),
  amount: z.number().positive("Amount must be greater than 0"),
  // Keep paidAt as a strict Date to align RHF resolver types
  paidAt: z.date(),
  method: z.nativeEnum(PaymentMethod),
  description: z.string().optional(),
  reference: z.string().optional(),
  tenancyId: z.number().int().positive(),
});

export type UpsertPaymentInput = z.infer<typeof upsertPaymentSchema>;

export function UpsertPaymentModal({
  children,
  payment,
  tenancies,
}: UpsertPaymentModalProps) {
  const [open, setOpen] = React.useState(false);

  // Helper: guard to narrow string to PaymentMethod
  const isPaymentMethod = (v: string): v is keyof typeof PaymentMethod => {
    return Object.prototype.hasOwnProperty.call(PaymentMethod, v);
  };

  // Helper: format Date to yyyy-MM-ddTHH:mm for input[type="datetime-local"]
  const toDatetimeLocal = (d: Date) => {
    try {
      return new Date(d).toISOString().slice(0, 16);
    } catch {
      return "";
    }
  };

  const form = useForm<UpsertPaymentInput>({
    resolver: zodResolver(upsertPaymentSchema),
    defaultValues: {
      id: payment?.id,
      amount: typeof payment?.amount === "number" ? payment.amount : undefined,
      paidAt: payment?.paidAt ? new Date(payment.paidAt) : new Date(),
      method: payment?.method ?? PaymentMethod.CASH,
      description: payment?.description ?? undefined,
      reference: payment?.reference ?? undefined,
      tenancyId: payment?.tenancyId ?? tenancies?.[0]?.id,
    },
  });

  const isEditing = !!payment;

  const { execute: execAdd, isExecuting: adding } = useAction(addPayment, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success("Payment recorded");
        setOpen(false);
        form.reset();
      } else {
        toast.error(data?.message || "Failed to record payment");
      }
    },
    onError: ({ error }) =>
      toast.error(error.serverError || "An unexpected error occurred"),
  });

  const { execute: execEdit, isExecuting: editing } = useAction(editPayment, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success("Payment updated");
        setOpen(false);
        form.reset();
      } else {
        toast.error(data?.message || "Failed to update payment");
      }
    },
    onError: ({ error }) =>
      toast.error(error.serverError || "An unexpected error occurred"),
  });

  const isLoading = adding || editing;

  React.useEffect(() => {
    if (open) {
      form.reset({
        id: payment?.id,
        amount: payment?.amount,
        paidAt: payment?.paidAt ? new Date(payment.paidAt) : new Date(),
        method: payment?.method ?? PaymentMethod.CASH,
        description: payment?.description ?? undefined,
        reference: payment?.reference ?? undefined,
        tenancyId: payment?.tenancyId ?? tenancies?.[0]?.id,
      });
    }
  }, [open, payment, form, tenancies]);

  const onSubmit = (data: UpsertPaymentInput) => {
    if (isEditing && payment?.id) {
      execEdit({ id: payment.id, ...data });
    } else {
      execAdd(data);
    }
  };

  const handleOpenChange = (next: boolean) => {
    if (!isLoading) setOpen(next);
  };

  return (
    <Credenza open={open} onOpenChange={handleOpenChange}>
      <CredenzaTrigger asChild>{children}</CredenzaTrigger>
      <CredenzaContent className="sm:max-w-[520px]!">
        <CredenzaHeader>
          <CredenzaTitle>
            {isEditing ? "Edit Payment" : "Record Payment"}
          </CredenzaTitle>
          <CredenzaDescription>
            {isEditing
              ? "Update the payment details below."
              : "Enter details to record a new payment."}
          </CredenzaDescription>
        </CredenzaHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <CredenzaBody>
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="tenancyId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tenant</FormLabel>
                      <FormControl>
                        <Select
                          disabled={isLoading}
                          value={String(field.value)}
                          onValueChange={(v) => field.onChange(Number(v))}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select a tenant" />
                          </SelectTrigger>
                          <SelectContent>
                            {tenancies.map((t) => (
                              <SelectItem key={t.id} value={String(t.id)}>
                                {t.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Amount</FormLabel>
                      <FormControl>
                        <NumberInput
                          step="0.01"
                          placeholder="0.00"
                          disabled={isLoading}
                          value={field.value || undefined}
                          onChange={(v) => field.onChange(Number(v))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="paidAt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Paid At</FormLabel>
                      <FormControl>
                        <Input
                          type="datetime-local"
                          disabled={isLoading}
                          value={toDatetimeLocal(field.value)}
                          onChange={(e) =>
                            field.onChange(new Date(e.target.value))
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="method"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Method</FormLabel>
                      <FormControl>
                        <Select
                          disabled={isLoading}
                          value={String(field.value)}
                          onValueChange={(v) => {
                            if (isPaymentMethod(v)) field.onChange(v);
                          }}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select a method" />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.keys(PaymentMethod).map((m) => (
                              <SelectItem key={m} value={m}>
                                {m.replaceAll("_", " ")}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="reference"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reference</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Optional reference"
                          disabled={isLoading}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Optional description"
                          disabled={isLoading}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CredenzaBody>

            <CredenzaFooter>
              <CredenzaClose asChild>
                <Button variant="outline" disabled={isLoading} type="button">
                  Cancel
                </Button>
              </CredenzaClose>
              <Button
                type="submit"
                disabled={isLoading}
                className="min-w-[120px]"
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isEditing ? "Update" : "Record"} Payment
              </Button>
            </CredenzaFooter>
          </form>
        </Form>
      </CredenzaContent>
    </Credenza>
  );
}
