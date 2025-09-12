"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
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
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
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
import { addProperty } from "../actions/add-property";
import { editProperty } from "../actions/edit-property";
import { toast } from "sonner";
import { z } from "zod";

interface Property {
  id: number;
  name: string;
  location: string;
}

interface UpsertPropertyModalProps {
  children: React.ReactNode;
  property?: Property | null;
  availableRents?: { id: number; amount: number }[];
}

const upsertPropertySchema = z
  .object({
    id: z.number().int().positive().optional(),
    name: z
      .string()
      .min(1, "Property name is required")
      .max(100, "Property name must be less than 100 characters"),
    location: z
      .string()
      .min(1, "Location is required")
      .max(200, "Location must be less than 200 characters"),
    rentMode: z.enum(["none", "existing", "new"]),
    existingRentId: z.number().int().positive().optional(),
    newRentAmount: z
      .number()
      .positive("Amount must be greater than 0")
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.rentMode === "existing" && !data.existingRentId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Select a rent",
        path: ["existingRentId"],
      });
    }
    if (data.rentMode === "new" && typeof data.newRentAmount !== "number") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Enter amount",
        path: ["newRentAmount"],
      });
    }
  });

export type UpsertPropertyInput = z.infer<typeof upsertPropertySchema>;

export function UpsertPropertyModal({
  children,
  property,
  availableRents,
}: UpsertPropertyModalProps) {
  const [open, setOpen] = React.useState(false);

  const form = useForm<UpsertPropertyInput>({
    resolver: zodResolver(upsertPropertySchema),
    defaultValues: {
      id: property?.id,
      name: property?.name || "",
      location: property?.location || "",
      rentMode: "none" as const,
      existingRentId: undefined,
      newRentAmount: undefined,
    },
  });

  const isEditing = !!property;

  // Set up actions
  const { execute: executeAddProperty, isExecuting: isAdding } = useAction(
    addProperty,
    {
      onSuccess: ({ data }) => {
        if (data?.success && data.payload) {
          setOpen(false);
          form.reset();
          toast.success("Property added successfully");
        } else {
          toast.error(data?.message || "Failed to add property");
        }
      },
      onError: ({ error }) => {
        toast.error(error.serverError || "An unexpected error occurred");
      },
    }
  );

  const { execute: executeEditProperty, isExecuting: isEditingProperty } =
    useAction(editProperty, {
      onSuccess: ({ data }) => {
        if (data?.success && data.payload) {
          setOpen(false);
          form.reset();
          toast.success("Property updated successfully");
        } else {
          toast.error(data?.message || "Failed to update property");
        }
      },
      onError: ({ error }) => {
        toast.error(error.serverError || "An unexpected error occurred");
      },
    });

  const isLoading = isAdding || isEditingProperty;

  // Reset form when property changes or modal opens
  React.useEffect(() => {
    if (open) {
      form.reset({
        id: property?.id,
        name: property?.name || "",
        location: property?.location || "",
        rentMode: "none",
        existingRentId: undefined,
        newRentAmount: undefined,
      });
    }
  }, [property, open, form]);

  const onSubmit = async (data: UpsertPropertyInput) => {
    // Build defaultRent structure matching server schema union
    let defaultRent: { id: number } | { amount: number } | undefined;
    if (data.rentMode === "existing" && data.existingRentId) {
      defaultRent = { id: data.existingRentId };
    } else if (
      data.rentMode === "new" &&
      typeof data.newRentAmount === "number"
    ) {
      defaultRent = { amount: data.newRentAmount };
    }

    if (isEditing && property?.id) {
      executeEditProperty({
        id: property.id,
        name: data.name,
        location: data.location,
        defaultRent,
      });
    } else {
      executeAddProperty({
        name: data.name,
        location: data.location,
        defaultRent,
      });
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!isLoading) {
      setOpen(newOpen);
    }
  };

  return (
    <Credenza open={open} onOpenChange={handleOpenChange}>
      <CredenzaTrigger asChild>{children}</CredenzaTrigger>
      <CredenzaContent className="sm:max-w-[425px]">
        <CredenzaHeader>
          <CredenzaTitle>
            {isEditing ? "Edit Property" : "Add New Property"}
          </CredenzaTitle>
          <CredenzaDescription>
            {isEditing
              ? "Update the property details below."
              : "Fill in the details to add a new property."}
          </CredenzaDescription>
        </CredenzaHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <CredenzaBody>
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Property Name</FormLabel>
                      <FormControl>
                        <Input placeholder="" disabled={isLoading} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location</FormLabel>
                      <FormControl>
                        <Input placeholder="" disabled={isLoading} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Rent selection */}
                <FormField
                  control={form.control}
                  name="rentMode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Default Rent</FormLabel>
                      <FormControl>
                        <div className="flex flex-col gap-2">
                          <Select
                            value={field.value}
                            disabled={isLoading}
                            onValueChange={(
                              value: "none" | "existing" | "new"
                            ) => {
                              field.onChange(value);
                              form.setValue("existingRentId", undefined);
                              form.setValue("newRentAmount", undefined);
                            }}
                          >
                            <SelectTrigger className="w-full justify-between">
                              <SelectValue placeholder="Choose default rent option" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="none">
                                No default rent
                              </SelectItem>
                              <SelectItem value="existing">
                                Select existing rent
                              </SelectItem>
                              <SelectItem value="new">
                                Create new rent amount
                              </SelectItem>
                            </SelectContent>
                          </Select>
                          {field.value === "existing" && (
                            <FormField
                              control={form.control}
                              name="existingRentId"
                              render={({ field: rentField }) => (
                                <FormItem className="flex flex-col gap-1">
                                  <FormControl>
                                    <Select
                                      disabled={isLoading}
                                      value={
                                        typeof rentField.value === "number"
                                          ? rentField.value.toString()
                                          : undefined
                                      }
                                      onValueChange={(val) =>
                                        rentField.onChange(
                                          val ? Number(val) : undefined
                                        )
                                      }
                                    >
                                      <SelectTrigger
                                        className="w-full justify-between"
                                        aria-invalid={
                                          !!form.formState.errors.existingRentId
                                        }
                                      >
                                        <SelectValue placeholder="Select rent..." />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {availableRents?.map((r) => (
                                          <SelectItem
                                            key={r.id}
                                            value={r.id.toString()}
                                          >
                                            #{r.id} - {r.amount}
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
                          {field.value === "new" && (
                            <FormField
                              control={form.control}
                              name="newRentAmount"
                              render={({ field: amountField }) => (
                                <FormItem className="flex flex-col gap-1">
                                  <FormControl>
                                    <Input
                                      type="number"
                                      step="0.01"
                                      placeholder="Enter amount"
                                      disabled={isLoading}
                                      value={amountField.value ?? ""}
                                      onChange={(e) =>
                                        amountField.onChange(
                                          e.target.value === ""
                                            ? undefined
                                            : Number(e.target.value)
                                        )
                                      }
                                      aria-invalid={
                                        !!form.formState.errors.newRentAmount
                                      }
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          )}
                        </div>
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
                className="min-w-[100px]"
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isEditing ? "Update" : "Add"} Property
              </Button>
            </CredenzaFooter>
          </form>
        </Form>
      </CredenzaContent>
    </Credenza>
  );
}
