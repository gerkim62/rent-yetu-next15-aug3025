"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useAction } from "next-safe-action/hooks";
import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { endOfYesterday } from "date-fns";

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
import { DatePicker } from "@/components/date-picker";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { LoadingSwap } from "@/components/ui/loading-swap";
import { toast } from "sonner";
import { endTenancy } from "../actions/end-tenancy";

const schema = z.object({
  removedAt: z.date({
    error: "Move-out date is required",
  }),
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
    resolver: zodResolver(schema)
  });

  const { execute, isPending } = useAction(endTenancy, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success("Tenancy ended successfully");
        form.reset();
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
    <div>
      <div
        className="__end-tenancy-modal-trigger"
        onClick={() => setOpen(true)}
      >
        {children}
      </div>
      <Credenza open={open} onOpenChange={(v) => !isPending && setOpen(v)}>
        <CredenzaTrigger
          className="__end-tenancy-modal-trigger [&:nth-child(2)]:hidden"
          asChild
        >
          {children}
        </CredenzaTrigger>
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
                          disabled={isPending}
                        />
                      </FormControl>
                      <div className="flex justify-end">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => field.onChange(endOfYesterday())}
                          disabled={isPending}
                          className="text-xs"
                        >
                          Yesterday
                        </Button>
                      </div>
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
                  <LoadingSwap isLoading={isPending}>
                    End Tenancy
                  </LoadingSwap>
                </Button>
              </CredenzaFooter>
            </form>
          </Form>
        </CredenzaContent>
      </Credenza>
    </div>
  );
}
