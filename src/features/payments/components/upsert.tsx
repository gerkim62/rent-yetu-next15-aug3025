"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useAction } from "next-safe-action/hooks";
import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import {
  Credenza,
  CredenzaBody,
  CredenzaClose,
  CredenzaContent,
  CredenzaDescription,
  CredenzaFooter,
  CredenzaHeader,
  CredenzaTitle,
  CredenzaTrigger,
} from "@/components/credenza";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { TransactionMethod } from "@/prisma.gen/enums";
import { CalendarIcon } from "lucide-react";
import { toast } from "sonner";
import { addPayment } from "../actions/add-payment";
import { editPayment } from "../actions/edit-payment";

interface TenancyOption {
  id: number;
  label: string; // e.g., "Tenant — Property / Unit"
}

interface PaymentShape {
  id: number;
  amount: number;
  paidAt: Date | string;
  method: keyof typeof TransactionMethod;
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
  id: z
    .number({
      error: "Invalid payment ID",
    })
    .int()
    .positive("Invalid payment ID")
    .optional(),
  amount: z
    .number({
      error: "Amount is required",
    })
    .positive("Amount must be greater than 0"),
  // Keep paidAt as a strict Date to align RHF resolver types
  paidAt: z.date({
    error: "Payment date is required",
  }),
  method: z.enum(TransactionMethod),
  description: z.string().optional(),
  reference: z.string().optional(),
  tenancyId: z
    .number({
      error: "Select a tenant",
    })
    .int()
    .positive("Select a valid tenant"),
});

export type UpsertPaymentInput = z.input<typeof upsertPaymentSchema>;

type UpsertPaymentOutput = z.output<typeof addPayment> &
  z.output<typeof editPayment>;

export function UpsertPaymentModal({
  children,
  payment,
  tenancies,
}: UpsertPaymentModalProps) {
  const [open, setOpen] = React.useState(false);

  // Helper: guard to narrow string to TransactionMethod
  const isTransactionMethod = (
    v: string
  ): v is keyof typeof TransactionMethod => {
    return Object.prototype.hasOwnProperty.call(TransactionMethod, v);
  };

  // Helpers to preserve time when changing date
  const setDateKeepTime = (base: Date, picked: Date) => {
    const withDate = new Date(base);
    withDate.setFullYear(
      picked.getFullYear(),
      picked.getMonth(),
      picked.getDate()
    );
    return withDate;
  };

  const setTimeHHMM = (base: Date, hhmm: string) => {
    const [hh, mm] = hhmm.split(":").map((n) => parseInt(n || "0", 10));

    if (!hh || !mm) return base;

    const next = new Date(base);
    if (!Number.isNaN(hh)) next.setHours(hh);
    if (!Number.isNaN(mm)) next.setMinutes(mm);
    next.setSeconds(0, 0);
    return next;
  };

  const form = useForm<UpsertPaymentInput, UpsertPaymentOutput>({
    resolver: zodResolver(upsertPaymentSchema),
    defaultValues: {
      id: payment?.id,
      paidAt: payment?.paidAt ? new Date(payment.paidAt) : new Date(),
      method: payment?.method ?? TransactionMethod.CASH,
      description: payment?.description ?? "",
      reference: payment?.reference || "",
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
        method: payment?.method ?? TransactionMethod.CASH,
        description: payment?.description ?? "",
        reference: payment?.reference ?? "",
        tenancyId: payment?.tenancyId ?? tenancies?.[0]?.id,
      });
    }
  }, [open, payment, form, tenancies]);

  const onSubmit = (data: UpsertPaymentInput) => {
    if (isEditing && payment?.id) {
      execEdit({ id: payment.id, ...data });
    } else {
      execAdd({ ...data, type: "REAL" });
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
                            {tenancies.length === 0 && (
                              <SelectItem disabled value="unavailable">
                                No tenants, add tenants first.
                              </SelectItem>
                            )}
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
                      <div className="flex gap-2">
                        <FormControl>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant={"outline"}
                                className={cn(
                                  "min-w-[220px] grow justify-start text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                                disabled={isLoading}
                                type="button"
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {field.value
                                  ? formatDate(field.value)
                                  : "Pick a date"}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent
                              className="w-auto p-0"
                              align="start"
                            >
                              <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={(d) => {
                                  if (!d) return;
                                  field.onChange(
                                    setDateKeepTime(
                                      field.value ?? new Date(),
                                      d
                                    )
                                  );
                                }}
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                        </FormControl>
                        <FormControl>
                          <div className="flex items-center gap-2">
                            <div className="relative">
                              {/* <Clock3 className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /> */}
                              <Input
                                className="pl-8 w-[120px]"
                                type="time"
                                step={60}
                                disabled={isLoading}
                                value={
                                  field.value
                                    ? `${String(
                                        field.value.getHours()
                                      ).padStart(2, "0")}:${String(
                                        field.value.getMinutes()
                                      ).padStart(2, "0")}`
                                    : ""
                                }
                                onChange={(e) =>
                                  field.onChange(
                                    setTimeHHMM(
                                      field.value ?? new Date(),
                                      e.target.value
                                    )
                                  )
                                }
                              />
                            </div>
                          </div>
                        </FormControl>
                      </div>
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
                            if (isTransactionMethod(v)) field.onChange(v);
                          }}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select a method" />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.keys(TransactionMethod).map((m) => (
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
                          placeholder="Optional"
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
                      <FormLabel>Notes</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Optional"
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
