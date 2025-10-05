"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, CalendarIcon } from "lucide-react";
import { useAction } from "next-safe-action/hooks";
import { parseAsBoolean, useQueryState } from "nuqs";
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
import { toast } from "sonner";
import { addBulkDiscount } from "../actions/add-bulk-discount";
import {
  bulkDiscountFormSchema,
  type BulkDiscountFormInput,
} from "../schemas/bulk-discount-form";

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

export function BulkDiscountModal({
  children,
  tenancies,
  properties,
}: BulkDiscountModalProps) {
  const [open, setOpen] = useQueryState(
    "bulk-discount-modal",
    parseAsBoolean.withDefault(false).withOptions({
      history: "push",
    })
  );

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

  const form = useForm<BulkDiscountFormInput>({
    resolver: zodResolver(bulkDiscountFormSchema),
    defaultValues: {
      scope: "single",
      tenancyIds: [],
      paidAt: new Date(),
      description: "",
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
        description: "",
      });
    }
  }, [open, form]);

  const onSubmit = (data: BulkDiscountFormInput) => {
    // Add method as CASH by default
    execute({ ...data, method: "CASH" });
  };

  const handleOpenChange = (next: boolean) => {
    if (!isPending) setOpen(next);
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
                            value={
                              field.value && field.value[0]
                                ? String(field.value[0])
                                : ""
                            }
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
                        <div className="flex items-center justify-between">
                          <FormLabel>Select Tenants</FormLabel>
                          {field.value && field.value.length > 0 && (
                            <span className="text-sm text-muted-foreground">
                              Selected {field.value.length}{" "}
                              {field.value.length === 1 ? "tenant" : "tenants"}
                            </span>
                          )}
                        </div>
                        <FormControl>
                          <div className="border rounded-lg p-3 max-h-26 overflow-y-auto space-y-2">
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
                                  checked={
                                    field.value && field.value.includes(t.id)
                                  }
                                  onCheckedChange={(checked) => {
                                    const currentValue = field.value || [];
                                    if (checked) {
                                      field.onChange([...currentValue, t.id]);
                                    } else {
                                      field.onChange(
                                        currentValue.filter((id) => id !== t.id)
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
                        </FormControl>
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
                    <FormItem hidden>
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
