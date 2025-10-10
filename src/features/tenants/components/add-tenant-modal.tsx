"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAction } from "next-safe-action/hooks";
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
import { toast } from "sonner";
import { addTenant } from "../actions/add-tenant";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { NumberInput } from "@/components/ui/number-input";
import { PhoneNumberSchema } from "@/lib/zod";
const schema = z.object({
  name: z.string().min(1, "Required"),
  phone: PhoneNumberSchema,
  unitId: z.number().int().positive(),
  openingBalance: z.number({
    error: "Required"
  }),
});

type InputType = z.input<typeof schema>;

type UnitOption = { id: number; label: string };

export function AddTenantModal({
  children,
  units,
}: {
  children: React.ReactNode;
  units: UnitOption[];
}) {
  const [open, setOpen] = React.useState(false);
  const noVacantUnits = units.length === 0;
  const form = useForm<InputType>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      phone: "",
      unitId: units?.[0]?.id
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
          openingBalance: NaN,
        });
        setOpen(false);
      } else {
        toast.error(data?.message || "Failed to add tenant");
      }
    },
    onError: ({ error }) =>
      toast.error(error.serverError || "Unexpected error"),
  });

  const onSubmit = (values: InputType) => execute(values);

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
                    name="openingBalance"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                         Amount Paid this Month
                        </FormLabel>
                        <FormControl>
                          <NumberInput
                            disabled={isPending}
                            {...field}
                            onChange={field.onChange}
                            placeholder="Negative if tenant owes money"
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
                  <Button type="button" variant="outline" disabled={isPending}>
                    Cancel
                  </Button>
                </CredenzaClose>
                <Button
                  type="submit"
                  disabled={isPending || !form.watch("unitId")}
                  className="min-w-[120px]"
                >
                  {isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Save Tenant
                </Button>
              </CredenzaFooter>
            </form>
          </Form>
        )}
      </CredenzaContent>
    </Credenza>
  );
}
