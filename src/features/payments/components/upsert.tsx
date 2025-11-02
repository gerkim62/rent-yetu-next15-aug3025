"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useAction } from "next-safe-action/hooks";

import * as React from "react";
import { useForm } from "react-hook-form";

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
import { LoadingSwap } from "@/components/ui/loading-swap";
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
import { PaymentMethod } from "@prisma/client";
import { CalendarIcon } from "lucide-react";
import { toast } from "sonner";
import { addPayment } from "../actions/add-payment";
import { editPayment } from "../actions/edit-payment";
import {
  upsertPaymentSchema,
  type UpsertPaymentInput,
} from "../schemas/upsert-payment";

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

export function UpsertPaymentModal({
  children,
  payment,
  tenancies,
}: UpsertPaymentModalProps) {
  const [open, setOpen] = React.useState(false);
  const [calendarOpen, setCalendarOpen] = React.useState(false);

  // Helper: guard to narrow string to PaymentMethod
  const isPaymentMethod = (
    v: string
  ): v is keyof typeof PaymentMethod => {
    return Object.prototype.hasOwnProperty.call(PaymentMethod, v);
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

  const form = useForm<UpsertPaymentInput>({
    resolver: zodResolver(upsertPaymentSchema),
    defaultValues: {
      id: payment?.id,
      paidAt: payment?.paidAt ? new Date(payment.paidAt) : new Date(),
      method: payment?.method ?? PaymentMethod.CASH,
      description: payment?.description ?? "",
      reference: payment?.reference || "",
      tenancyId: payment?.tenancyId ?? tenancies?.[0]?.id,
    },
  });

  const isEditing = !!payment;

  const { execute: execAdd, isPending: adding } = useAction(addPayment, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success("Rent payment recorded");
        setOpen(false);
        form.reset();
      } else {
        toast.error(data?.message || "Failed to record rent payment");
      }
    },
    onError: ({ error }) =>
      toast.error(error.serverError || "An unexpected error occurred"),
  });

  const { execute: execEdit, isPending: editing } = useAction(editPayment, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success("Rent payment updated");
        setOpen(false);
        form.reset();
      } else {
        toast.error(data?.message || "Failed to update rent payment");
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
            {isEditing ? "Edit Rent Payment" : "Record Rent Payment"}
          </CredenzaTitle>
          <CredenzaDescription>
            {isEditing
              ? "Update the rent payment details below."
              : "Enter details to record a new rent payment."}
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

                <div className="flex gap-4">
                  <div className="flex-1">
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
                  </div>
                  <div className="flex-1">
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
                  </div>
                </div>

                <FormField
                  control={form.control}
                  name="paidAt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Paid At</FormLabel>
                      <div className="grid grid-cols-[2fr_1fr] gap-2">
                        <FormControl>
                          <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                            <PopoverTrigger asChild>
                              <Button
                                variant={"outline"}
                                className={cn(
                                  "w-full justify-start text-left font-normal",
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
                                  setCalendarOpen(false);
                                }}
                                autoFocus
                              />
                            </PopoverContent>
                          </Popover>
                        </FormControl>
                        <FormControl>
                          <div className="flex items-center gap-2">
                            <div className="relative">
                           
                              <Input
                                className="pl-8 w-full"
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
                <LoadingSwap isLoading={isLoading}>
                  {isEditing ? "Update" : "Record"} Rent Payment
                </LoadingSwap>
              </Button>
            </CredenzaFooter>
          </form>
        </Form>
      </CredenzaContent>
    </Credenza>
  );
}
