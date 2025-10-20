"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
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
import { endTenancy } from "../actions/end-tenancy";
import { DatePicker } from "@/components/date-picker";
import { zonedEndOfMonth } from "@/lib/zoned-date-helpers";
import { LOCAL_TIMEZONE } from "@/shared/constants/date";

const schema = z.object({
  removedAt: z.date(),
});

type InputType = z.infer<typeof schema>;

type EndTenancyModalProps = {
  children: React.ReactNode;
  tenancyId: number;
  tenantName: string;
  unitName: string;
  propertyName: string;
};

export function EndTenancyModal({
  children,
  tenancyId,
  tenantName,
  unitName,
  propertyName,
}: EndTenancyModalProps) {
  const [open, setOpen] = React.useState(false);
  const form = useForm<InputType>({
    resolver: zodResolver(schema),
    defaultValues: {
      removedAt: zonedEndOfMonth(new Date(), LOCAL_TIMEZONE),
    },
  });

  const { execute, isExecuting } = useAction(endTenancy, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success("Tenancy ended successfully");
        form.reset({
          removedAt: zonedEndOfMonth(new Date(), LOCAL_TIMEZONE),
        });
        setOpen(false);
      } else {
        toast.error(data?.message || "Failed to end tenancy");
      }
    },
    onError: ({ error }) =>
      toast.error(error.serverError || "Unexpected error"),
  });

  const onSubmit = (values: InputType) => {
    execute({ tenancyId, removedAt: (values.removedAt) });
  };

  return (
    <Credenza open={open} onOpenChange={(v) => !isExecuting && setOpen(v)}>
      <CredenzaTrigger asChild>{children}</CredenzaTrigger>
      <CredenzaContent className="">
        <CredenzaHeader>
          <CredenzaTitle>End Tenancy</CredenzaTitle>
          <CredenzaDescription>
            Select the date when {tenantName} left {unitName} at {propertyName}.
          </CredenzaDescription>
        </CredenzaHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <CredenzaBody>
              <FormField
                control={form.control}
                name="removedAt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date Tenant Left</FormLabel>
                    <FormControl>
                      <DatePicker
                        date={field.value}
                        onDateChange={field.onChange}
                        placeholder="Select date tenant left"
                        disabled={isExecuting}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CredenzaBody>
            <CredenzaFooter>
              <CredenzaClose asChild>
                <Button type="button" variant="outline" disabled={isExecuting}>
                  Cancel
                </Button>
              </CredenzaClose>
              <Button
                type="submit"
                disabled={isExecuting}
                className="min-w-[120px]"
              >
                <LoadingSwap isLoading={isExecuting}>
                  End Tenancy
                </LoadingSwap>
              </Button>
            </CredenzaFooter>
          </form>
        </Form>
      </CredenzaContent>
    </Credenza>
  );
}
