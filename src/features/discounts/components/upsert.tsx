"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, CalendarIcon } from "lucide-react";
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
import { TransactionMethod } from "@prisma/client";
import { toast } from "sonner";
import { addDiscount } from "../actions/add-discount";
import { editDiscount } from "../actions/edit-discount";

interface TenancyOption {
  id: number;
  label: string;
}

interface DiscountShape {
  id?: number;
  amount: number;
  paidAt: Date | string;
  method?: keyof typeof TransactionMethod;
  description?: string | null;
  reference?: string | null;
  tenancyId: number;
}

interface UpsertDiscountModalProps {
  children: React.ReactNode;
  discount?: DiscountShape | null;
  tenancies: TenancyOption[];
}

const upsertDiscountSchema = z.object({
  id: z.number().int().positive().optional(),
  amount: z.number().positive("Amount must be greater than 0"),
  paidAt: z.date(),
  method: z.enum(TransactionMethod),
  description: z.string().optional(),
  reference: z.string().optional(),
  tenancyId: z.number().int().positive("Select a valid tenant"),
});

export type UpsertDiscountInput = z.input<typeof upsertDiscountSchema>;
type UpsertDiscountOutput = z.output<typeof addDiscount> &
  z.output<typeof editDiscount>;

export function UpsertDiscountModal({
  children,
  discount,
  tenancies,
}: UpsertDiscountModalProps) {
  const [open, setOpen] = React.useState(false);

  const isTransactionMethod = (
    v: string
  ): v is keyof typeof TransactionMethod => {
    return Object.prototype.hasOwnProperty.call(TransactionMethod, v);
  };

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

  const form = useForm<UpsertDiscountInput, UpsertDiscountOutput>({
    resolver: zodResolver(upsertDiscountSchema),
    defaultValues: {
      id: discount?.id,
      paidAt: discount?.paidAt ? new Date(discount.paidAt) : new Date(),
      method: discount?.method ?? TransactionMethod.CASH,
      description: discount?.description ?? "",
      reference: discount?.reference || "",
      tenancyId: discount?.tenancyId ?? tenancies?.[0]?.id,
    },
  });

  const isEditing = !!discount;

  const { execute: execAdd, isPending: adding } = useAction(addDiscount, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success("Discount added");
        setOpen(false);
        form.reset();
      } else {
        toast.error(data?.message || "Failed to add discount");
      }
    },
    onError: ({ error }) =>
      toast.error(error.serverError || "An unexpected error occurred"),
  });

  const { execute: execEdit, isPending: editing } = useAction(editDiscount, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success("Discount updated");
        setOpen(false);
        form.reset();
      } else {
        toast.error(data?.message || "Failed to update discount");
      }
    },
    onError: ({ error }) =>
      toast.error(error.serverError || "An unexpected error occurred"),
  });

  const isLoading = adding || editing;

  React.useEffect(() => {
    if (open) {
      form.reset({
        id: discount?.id,
        amount: discount?.amount,
        paidAt: discount?.paidAt ? new Date(discount.paidAt) : new Date(),
        method: discount?.method ?? TransactionMethod.CASH,
        description: discount?.description ?? "",
        reference: discount?.reference ?? "",
        tenancyId: discount?.tenancyId ?? tenancies?.[0]?.id,
      });
    }
  }, [open, discount, form, tenancies]);

  const onSubmit = (data: UpsertDiscountInput) => {
    if (isEditing && discount?.id) {
      execEdit({ id: discount.id, ...data });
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
            {isEditing ? "Edit Discount" : "Add Discount"}
          </CredenzaTitle>
          <CredenzaDescription>
            {isEditing
              ? "Update the discount details below."
              : "Enter details to add a new discount."}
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
                      <FormLabel>Discount Amount</FormLabel>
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
                      <FormLabel>Date</FormLabel>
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
                {isEditing ? "Update" : "Add"} Discount
              </Button>
            </CredenzaFooter>
          </form>
        </Form>
      </CredenzaContent>
    </Credenza>
  );
}
