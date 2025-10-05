"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useAction } from "next-safe-action/hooks";
import { parseAsBoolean, useQueryState } from "nuqs";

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
import { addUnit } from "../actions/add-unit";
import { editUnit } from "../actions/edit-unit";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { NumberInput } from "@/components/ui/number-input";
import {
  upsertUnitSchema,
  type UpsertUnitInput,
  type UpsertUnitOutput,
} from "../schemas/upsert-unit";
import Link from "next/link";

interface UnitShape {
  id: number;
  name: string;
  rentAmount: number;
  propertyId: number;
}

interface PropertyOption {
  id: number;
  name: string;
  location?: string;
}

interface UpsertUnitModalProps {
  children: React.ReactNode;
  unit?: UnitShape | null;
  properties: PropertyOption[];
}

export function UpsertUnitModal({
  children,
  unit,
  properties,
}: UpsertUnitModalProps) {
  const [open, setOpen] = useQueryState(
    "unit-modal",
    parseAsBoolean.withDefault(false).withOptions({
      history: "push",
    })
  );
  const noProperties = properties.length === 0;

  const form = useForm<UpsertUnitInput, UpsertUnitOutput>({
    resolver: zodResolver(upsertUnitSchema),
    defaultValues: {
      id: unit?.id,
      name: unit?.name || "",
      rentAmount:
        typeof unit?.rentAmount === "number" ? unit?.rentAmount : undefined,
      propertyId: unit?.propertyId || properties?.[0]?.id,
    },
  });

  const isEditing = !!unit;

  const {
    execute: executeAdd,
    isExecuting: isAdding,
    isPending: isAddUnitPending,
  } = useAction(addUnit, {
    onSuccess: ({ data }) => {
      if (data?.success && data.payload) {
        setOpen(false);
        form.reset();
        toast.success("Unit added successfully");
      } else {
        toast.error(data?.message || "Failed to add unit");
      }
    },
    onError: ({ error }) =>
      toast.error(error.serverError || "An unexpected error occurred"),
  });

  const {
    execute: executeEdit,
    isExecuting: isEditingUnit,
    isPending: isEditUnitPending,
  } = useAction(editUnit, {
    onSuccess: ({ data }) => {
      if (data?.success && data.payload) {
        setOpen(false);
        form.reset();
        toast.success("Unit updated successfully");
      } else {
        toast.error(data?.message || "Failed to update unit");
      }
    },
    onError: ({ error }) =>
      toast.error(error.serverError || "An unexpected error occurred"),
  });

  const isLoading =
    isAdding || isEditingUnit || isEditUnitPending || isAddUnitPending;

  React.useEffect(() => {
    if (open) {
      form.reset({
        id: unit?.id,
        name: unit?.name || "",
        rentAmount: unit?.rentAmount,
        propertyId: unit?.propertyId || properties?.[0]?.id,
      });
    }
  }, [unit, open, form, properties]);

  const onSubmit = async (data: UpsertUnitInput) => {
    if (isEditing && unit?.id) {
      executeEdit({
        id: unit.id,
        name: data.name,
        propertyId: data.propertyId,
      });
    } else {
      executeAdd({
        name: data.name,
        propertyId: data.propertyId,
        rent: { amount: data.rentAmount },
      });
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!isLoading) setOpen(newOpen);
  };

  return (
    <Credenza open={open} onOpenChange={handleOpenChange}>
      <CredenzaTrigger asChild>{children}</CredenzaTrigger>
      <CredenzaContent className="sm:max-w-[480px]">
        <CredenzaHeader>
          <CredenzaTitle>
            {isEditing ? "Edit Unit" : "Add New Unit"}
          </CredenzaTitle>
          <CredenzaDescription>
            {isEditing
              ? "Update the unit details below."
              : noProperties
              ? "You need to add a property first."
              : "Fill in the details to add a new unit."}
          </CredenzaDescription>
        </CredenzaHeader>

        {noProperties && !isEditing ? (
          <>
            <CredenzaBody>
              <p className="text-sm text-muted-foreground">
                Before you can add units, you need to create at least one
                property. Properties are the buildings or locations where your
                units are located.
              </p>
            </CredenzaBody>
            <CredenzaFooter>
              <Button asChild disabled={isLoading}>
                <Link
                  href="/properties"
                  aria-label="Go to properties to add a property"
                >
                  Go to Properties
                </Link>
              </Button>
              <CredenzaClose asChild>
                <Button type="button" variant="outline" disabled={isLoading}>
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
                  {" "}
                  <FormField
                    control={form.control}
                    name="propertyId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Property</FormLabel>
                        <FormControl>
                          <Select
                            disabled={isLoading || isEditing}
                            value={String(field.value)}
                            onValueChange={(v) => field.onChange(Number(v))}
                          >
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Select a property" />
                            </SelectTrigger>
                            <SelectContent>
                              {properties.map((p) => (
                                <SelectItem key={p.id} value={String(p.id)}>
                                  {p.name}
                                  {p.location ? ` — ${p.location}` : ""}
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
                        <FormLabel>Unit Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder=""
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
                    name="rentAmount"
                    render={({ field }) => (
                      <FormItem hidden={isEditing}>
                        <FormLabel>Monthly Rent</FormLabel>
                        <FormControl>
                          <NumberInput
                            step="0.01"
                            placeholder="0.00"
                            disabled={isLoading}
                            value={field.value || undefined}
                            onChange={(value) => field.onChange(Number(value))}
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
                  {isLoading && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {isEditing ? "Update" : "Add"} Unit
                </Button>
              </CredenzaFooter>
            </form>
          </Form>
        )}
      </CredenzaContent>
    </Credenza>
  );
}
