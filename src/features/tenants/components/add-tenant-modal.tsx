"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAction } from "next-safe-action/hooks";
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { toast } from "sonner";
import { addTenant } from "../actions/add-tenant";
import Link from "next/link";
import { Info } from "lucide-react";
import { NumberInput } from "@/components/ui/number-input";
import { PhoneNumberSchema } from "@/lib/zod";
import { format } from "date-fns-tz";
import { LOCAL_TIMEZONE } from "@/shared/constants/date";
import { useHideDialogOnNavigateAway } from "@/hooks/use-hide-dialog-on-navigate-away";

const schema = z.object({
  name: z.string().min(1, "Required"),
  phone: PhoneNumberSchema,
  unitId: z.number().int().positive(),
  balanceType: z.enum(["paid", "owes"], {
    error: "Please select paid or owes",
  }),
  balanceAmount: z.number({
    error: "Required",
  }).nonnegative("Amount cannot be negative"),
  emergencyContact: z.string().optional(),
}).refine(
  (data) => {
    if (data.balanceType === "owes") {
      return data.balanceAmount > 0;
    }
    return true;
  },
  {
    message: "Amount owed must be greater than zero",
    path: ["balanceAmount"],
  }
);

type InputType = z.input<typeof schema>;

type UnitOption = { id: number; label: string };

function InfoPopover({ children }: { children: React.ReactNode }) {
  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="w-auto mx-1 max-w-screen p-3">
        <div className="space-y-0.5 text-xs">
          <p><strong>Paid:</strong> For this month and upcoming months.</p>
          <p><strong>Owes:</strong> Outstanding balance from previous months.</p>
        </div>
      </PopoverContent>
    </Popover>
  )
}


export function AddTenantModal({
  children,
  units,
}: {
  children: React.ReactNode;
  units: UnitOption[];
}) {
  const [open, setOpen] = React.useState(false);
  const noVacantUnits = units.length === 0;

  useHideDialogOnNavigateAway(setOpen);
  const form = useForm<InputType>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      phone: "",
      unitId: units?.[0]?.id,
      emergencyContact: "",
    },
  });

  const { execute, isPending } = useAction(addTenant, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success("Tenant added successfully");
        form.reset({
          name: "",
          phone: "",
          unitId: units?.[0]?.id,
          emergencyContact: "",
        });
        setOpen(false);
      } else {
        toast.error(data?.message || "Failed to add tenant");
      }
    },
    onError: ({ error }) =>
      toast.error(error.serverError || "Unexpected error"),
  });

  const onSubmit = (values: InputType) => {
    const openingBalance = values.balanceType === "owes"
      ? values.balanceAmount * -1
      : values.balanceAmount;

    execute({
      name: values.name,
      phone: values.phone,
      unitId: values.unitId,
      openingBalance,
      emergencyContact: values.emergencyContact || undefined,
    });
  };

  const balanceType = useWatch({ control: form.control, name: "balanceType" });
  const unitId = useWatch({ control: form.control, name: "unitId" });

  return (
    <Credenza open={open} onOpenChange={(v) => !isPending && setOpen(v)}>
      <CredenzaTrigger asChild>{children}</CredenzaTrigger>
      <CredenzaContent className="">
        <CredenzaHeader>
          <CredenzaTitle>Add Tenant</CredenzaTitle>
          <CredenzaDescription>
            {noVacantUnits
              ? "No vacant units are available. Remove a tenant or add a new unit to proceed."
              : "Enter basic details for the tenant."}
          </CredenzaDescription>
        </CredenzaHeader>
        {noVacantUnits ? (
          <>
            <CredenzaBody>
              <span className="sr-only">No vacant units available</span>
            </CredenzaBody>
            <CredenzaFooter>
              <Button asChild disabled={isPending}>
                <Link
                  href="/units"
                  aria-label="Go to units to manage or free a unit"
                >
                  Go to Units
                </Link>
              </Button>
              <CredenzaClose asChild>
                <Button type="button" variant="outline" disabled={isPending}>
                  Close
                </Button>
              </CredenzaClose>
            </CredenzaFooter>
          </>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <CredenzaBody>
                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="unitId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Assign to Unit</FormLabel>
                        <FormControl>
                          <Select
                            disabled={isPending}
                            value={
                              field.value !== undefined && field.value !== null
                                ? String(field.value)
                                : undefined
                            }
                            onValueChange={(val) => field.onChange(Number(val))}
                          >
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Select a unit" />
                            </SelectTrigger>
                            <SelectContent>
                              {units.map((u) => (
                                <SelectItem key={u.id} value={String(u.id)}>
                                  {u.label}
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
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tenant Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Full name"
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
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tenant Phone</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Phone number"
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
                    name="emergencyContact"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Emergency Contact</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Emergency contact details"
                            disabled={isPending}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                    <div className="space-y-2">
                      <FormLabel className="flex items-center gap-2">
                        Balance as at {
                          format(new Date(), "MMMM", { timeZone: LOCAL_TIMEZONE })
                        }
                        <InfoPopover>
                          <Button variant="ghost" size="sm" className="h-4 w-4 p-0">
                            <Info className="h-4 w-4" />
                          </Button>
                        </InfoPopover>
                      </FormLabel>
                      <div className="flex rounded-md border border-input">
                        <FormField
                          control={form.control}
                          name="balanceType"
                          render={({ field }) => (
                            <FormItem className="flex-shrink-0">
                              <FormControl>
                                <Select
                                  disabled={isPending}
                                  value={field.value}
                                  onValueChange={field.onChange}
                                >
                                  <SelectTrigger className="border-0 border-r rounded-none rounded-l-md h-10 w-[100px] focus:ring-2 focus:ring-ring focus:ring-offset-0 focus:relative focus:z-10">
                                    <SelectValue placeholder="Select" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="paid">Paid</SelectItem>
                                    <SelectItem value="owes">Owes</SelectItem>
                                  </SelectContent>
                                </Select>
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="balanceAmount"
                          render={({ field }) => (
                            <FormItem className="flex-1">
                              <FormControl>
                                <NumberInput
                                  disabled={isPending}
                                  {...field}
                                  onChange={field.onChange}
                                  placeholder={
                                    balanceType === "paid"
                                      ? "Can be 0"
                                      : balanceType === "owes"
                                        ? "Greater than 0"
                                        : "Select type first"
                                  }
                                  className="border-0 rounded-none rounded-r-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0 focus-visible:relative focus-visible:z-10"
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={form.control}
                        name="balanceType"
                        render={() => (
                          <FormItem>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="balanceAmount"
                        render={() => (
                          <FormItem>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                </div>
              </CredenzaBody>
              <CredenzaFooter>
                <CredenzaClose asChild>
                  <Button type="button" variant="outline" disabled={isPending}>
                    Cancel
                  </Button>
                </CredenzaClose>
                <Button
                  type="submit"
                  disabled={isPending || !unitId}
                  className="min-w-[120px]"
                >
                  <LoadingSwap isLoading={isPending}>
                    Save Tenant
                  </LoadingSwap>
                </Button>
              </CredenzaFooter>
            </form>
          </Form>
        )}
      </CredenzaContent>
    </Credenza>
  );
}