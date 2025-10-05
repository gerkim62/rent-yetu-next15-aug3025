"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { z } from "zod";
import { addProperty } from "../actions/add-property";
import { editProperty } from "../actions/edit-property";

interface Property {
  id: number;
  name: string;
  location: string;
}

interface UpsertPropertyModalProps {
  children: React.ReactNode;
  property?: Property | null;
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
 
  })

export type UpsertPropertyInput = z.infer<typeof upsertPropertySchema>;

export function UpsertPropertyModal({
  children,
  property,
}: UpsertPropertyModalProps) {
  const [open, setOpen] = useQueryState(
    "property-modal",
    parseAsBoolean.withDefault(false).withOptions({
      history: "push",
    })
  );

  const form = useForm<UpsertPropertyInput>({
    resolver: zodResolver(upsertPropertySchema),
    defaultValues: {
      id: property?.id,
      name: property?.name || "",
      location: property?.location || "",
    },
  });

  const isEditing = !!property;

  // Set up actions
  const {
    execute: executeAddProperty,
    isExecuting: isAdding,
    isTransitioning: isAddPropertyTransitioning,
  } = useAction(addProperty, {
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
  });

  const {
    execute: executeEditProperty,
    isExecuting: isEditingProperty,
    isTransitioning: isEditPropertyTransitioning,
  } = useAction(editProperty, {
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

  const isTransitioning =
  isAddPropertyTransitioning || isEditPropertyTransitioning;
  const isLoading = isAdding || isEditingProperty || isTransitioning

  // Reset form when property changes or modal opens
  React.useEffect(() => {
    if (open) {
      form.reset({
        id: property?.id,
        name: property?.name || "",
        location: property?.location || "",
      });
    }
  }, [property, open, form]);

  const onSubmit = async (data: UpsertPropertyInput) => {
    if (isEditing && property?.id) {
      executeEditProperty({
        id: property.id,
        name: data.name,
        location: data.location,
      });
    } else {
      executeAddProperty({
        name: data.name,
        location: data.location,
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
