"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { Loader2 } from "lucide-react";
import { DatePicker } from "@/components/date-picker";
import { endOfMonth } from "date-fns";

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
  const [open, setOpen] = useQueryState(
    "end-tenancy-modal",
    parseAsBoolean.withDefault(false).withOptions({
      history: "push",
    })
  );
  const form = useForm<InputType>({
    resolver: zodResolver(schema),
    defaultValues: {
      removedAt: endOfMonth(new Date()),
    },
  });

  const { execute, isPending } = useAction(endTenancy, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success("Tenancy ended successfully");
        form.reset({
          removedAt: endOfMonth(new Date()),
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
    execute({ tenancyId, removedAt: values.removedAt });
  };

  return (
    <Credenza open={open} onOpenChange={(v) => !isPending && setOpen(v)}>
      <CredenzaTrigger asChild>{children}</CredenzaTrigger>
      <CredenzaContent className="sm:max-w-[425px]">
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
                        disabled={isPending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CredenzaBody>
            <CredenzaFooter>
              <CredenzaClose asChild>
                <Button type="button" variant="outline" disabled={isPending}>
                  Cancel
                </Button>
              </CredenzaClose>
              <Button
                type="submit"
                disabled={isPending}
                className="min-w-[120px]"
              >
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                End Tenancy
              </Button>
            </CredenzaFooter>
          </form>
        </Form>
      </CredenzaContent>
    </Credenza>
  );
}
