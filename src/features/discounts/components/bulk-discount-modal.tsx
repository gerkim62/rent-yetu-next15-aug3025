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
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { addBulkDiscount } from "../actions/add-bulk-discount";

interface TenancyOption {
  id: number;
  label: string;
}

interface PropertyOption {
  id: number;
  name: string;
}

interface BulkDiscountModalProps {
  children: React.ReactNode;
  tenancies: TenancyOption[];
  properties: PropertyOption[];
}

const bulkDiscountSchema = z.object({
  scope: z.enum(["single", "property", "selected"]),
  tenancyIds: z
    .array(z.number().int().positive())
    .min(1, "Select at least one tenant"),
  propertyId: z.number().int().positive().optional(),
  amount: z.number().positive("Amount must be greater than 0"),
  paidAt: z.date(),
  method: z.enum(["CASH", "ONLINE", "MOBILE_MONEY", "CHEQUE", "BANK_TRANSFER"]),
  description: z.string().optional(),
  reference: z.string().optional(),
});

type BulkDiscountInput = z.input<typeof bulkDiscountSchema>;

export function BulkDiscountModal({
  children,
  tenancies,
  properties,
}: BulkDiscountModalProps) {
  const [open, setOpen] = React.useState(false);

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

  const form = useForm<BulkDiscountInput>({
    resolver: zodResolver(bulkDiscountSchema),
    defaultValues: {
      scope: "single",
      tenancyIds: [],
      paidAt: new Date(),
      method: "CASH",
      description: "",
      reference: "",
    },
  });

  const scopeValue = form.watch("scope");

  const { execute, isPending } = useAction(addBulkDiscount, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success(data.message || "Bulk discounts added");
        setOpen(false);
        form.reset();
      } else {
        toast.error(data?.message || "Failed to add bulk discounts");
      }
    },
    onError: ({ error }) =>
      toast.error(error.serverError || "An unexpected error occurred"),
  });

  React.useEffect(() => {
    if (open) {
      form.reset({
        scope: "single",
        tenancyIds: [],
        propertyId: undefined,
        amount: undefined,
        paidAt: new Date(),
        method: "CASH",
        description: "",
        reference: "",
      });
    }
  }, [open, form]);

  const onSubmit = (data: BulkDiscountInput) => {
    execute(data);
  };

  const handleOpenChange = (next: boolean) => {
    if (!isPending) setOpen(next);
  };

  const isTransactionMethod = (
    v: string
  ): v is keyof typeof TransactionMethod => {
    return Object.prototype.hasOwnProperty.call(TransactionMethod, v);
  };

  return (
    <Credenza open={open} onOpenChange={handleOpenChange}>
      <CredenzaTrigger asChild>{children}</CredenzaTrigger>
      <CredenzaContent className="sm:max-w-[520px]">
        <CredenzaHeader>
          <CredenzaTitle>Add Bulk Discount</CredenzaTitle>
          <CredenzaDescription>
            Add discounts to single or multiple tenants at once.
          </CredenzaDescription>
        </CredenzaHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <CredenzaBody>
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="scope"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Scope</FormLabel>
                      <FormControl>
                        <Select
                          disabled={isPending}
                          value={field.value}
                          onValueChange={(value) => {
                            field.onChange(value);
                            // Reset tenancy/property selections on scope change
                            form.setValue("tenancyIds", []);
                            form.setValue("propertyId", undefined);
                          }}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select scope" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="single">
                              Single Tenant
                            </SelectItem>
                            <SelectItem value="property">
                              All Tenants in Property
                            </SelectItem>
                            <SelectItem value="selected">
                              Selected Tenants
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {scopeValue === "property" && (
                  <FormField
                    control={form.control}
                    name="propertyId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Property</FormLabel>
                        <FormControl>
                          <Select
                            disabled={isPending}
                            value={field.value ? String(field.value) : ""}
                            onValueChange={(v) => field.onChange(Number(v))}
                          >
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Select a property" />
                            </SelectTrigger>
                            <SelectContent>
                              {properties.length === 0 && (
                                <SelectItem disabled value="unavailable">
                                  No properties available
                                </SelectItem>
                              )}
                              {properties.map((p) => (
                                <SelectItem key={p.id} value={String(p.id)}>
                                  {p.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {scopeValue === "single" && (
                  <FormField
                    control={form.control}
                    name="tenancyIds"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Select Tenant</FormLabel>
                        <FormControl>
                          <Select
                            disabled={isPending}
                            value={field.value[0] ? String(field.value[0]) : ""}
                            onValueChange={(v) => field.onChange([Number(v)])}
                          >
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Choose a tenant..." />
                            </SelectTrigger>
                            <SelectContent>
                              {tenancies.length === 0 && (
                                <SelectItem disabled value="unavailable">
                                  No tenants available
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
                )}

                {scopeValue === "selected" && (
                  <FormField
                    control={form.control}
                    name="tenancyIds"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Select Tenants</FormLabel>
                        <div className="border rounded-lg p-3 max-h-48 overflow-y-auto space-y-2 mt-2">
                          {tenancies.length === 0 && (
                            <p className="text-sm text-muted-foreground">
                              No tenants available
                            </p>
                          )}
                          {tenancies.map((t) => (
                            <div
                              key={t.id}
                              className="flex items-center space-x-2"
                            >
                              <Checkbox
                                id={`tenant-${t.id}`}
                                checked={field.value.includes(t.id)}
                                onCheckedChange={(checked) => {
                                  if (checked) {
                                    field.onChange([...field.value, t.id]);
                                  } else {
                                    field.onChange(
                                      field.value.filter((id) => id !== t.id)
                                    );
                                  }
                                }}
                              />
                              <Label
                                htmlFor={`tenant-${t.id}`}
                                className="text-sm font-normal cursor-pointer"
                              >
                                {t.label}
                              </Label>
                            </div>
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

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
                          disabled={isPending}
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
                                disabled={isPending}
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
                                disabled={isPending}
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
                          disabled={isPending}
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
                          disabled={isPending}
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
                          placeholder="e.g., Loyalty, Early Pay"
                          disabled={isPending}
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
                <Button variant="outline" disabled={isPending} type="button">
                  Cancel
                </Button>
              </CredenzaClose>
              <Button
                type="submit"
                disabled={isPending}
                className="min-w-[120px]"
              >
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Add Discount
              </Button>
            </CredenzaFooter>
          </form>
        </Form>
      </CredenzaContent>
    </Credenza>
  );
}
