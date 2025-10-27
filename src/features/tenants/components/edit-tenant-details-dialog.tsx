"use client";

import {
    Credenza,
    CredenzaBody,
    CredenzaContent,
    CredenzaDescription,
    CredenzaFooter,
    CredenzaHeader,
    CredenzaTitle,
    CredenzaTrigger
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
import { LoadingSwap } from "@/components/ui/loading-swap";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAction } from "next-safe-action/hooks";
import * as React from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { editTenantDetails } from "../actions/edit-tenant-details";
import { PhoneNumberSchema } from "@/lib/zod";

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  phone: PhoneNumberSchema,
  email: z.string().email("Invalid email").optional().or(z.literal("")),
});

type InputType = z.input<typeof schema>;

interface EditTenantDetailsDialogProps {
  tenant: {
    id: number;
    name: string;
    phone: string;
    email?: string | null;
  };
  children: React.ReactNode;
}

export function EditTenantDetailsDialog({
  tenant,
  children,
}: EditTenantDetailsDialogProps) {
  const [open, setOpen] = React.useState(false);
  const form = useForm<InputType>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: tenant.name,
      phone: tenant.phone,
      email: tenant.email || "",
    },
  });

  const { execute, isPending } = useAction(editTenantDetails, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success("Tenant details updated successfully");
        form.reset({
          name: data.payload.name,
          phone: data.payload.phone,
          email: data.payload.email || "",
        });
        setOpen(false);
      } else {
        toast.error(data?.message || "Failed to update tenant details");
      }
    },
    onError: ({ error }) =>
      toast.error(error.serverError || "Unexpected error"),
  });

  const onSubmit = (values: InputType) => {
    execute({
      tenantId: tenant.id,
      name: values.name,
      phone: values.phone,
      email: values.email || undefined,
    });
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!isPending) {
      setOpen(newOpen);
      if (!newOpen) {
        form.reset({
          name: tenant.name,
          phone: tenant.phone,
          email: tenant.email || "",
        });
      }
    }
  };

  return (
    <Credenza open={open} onOpenChange={handleOpenChange}>
      <CredenzaTrigger asChild>{children}</CredenzaTrigger>
      <CredenzaContent className="">
        <CredenzaHeader>
          <CredenzaTitle>Edit Tenant Details</CredenzaTitle>
          <CredenzaDescription>
            Update {tenant.name}&apos;s contact information.
          </CredenzaDescription>
        </CredenzaHeader>
        <CredenzaBody>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter full name"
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
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter phone number"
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
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address (Optional)</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="Enter email address"
                        disabled={isPending}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </form>
          </Form>
        </CredenzaBody>
        <CredenzaFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={isPending}>
            Cancel
          </Button>
          <Button
            onClick={form.handleSubmit(onSubmit)}
            disabled={isPending}
            className="min-w-[100px]"
          >
            <LoadingSwap isLoading={isPending}>Save Changes</LoadingSwap>
          </Button>
        </CredenzaFooter>
      </CredenzaContent>
    </Credenza>
  );
}