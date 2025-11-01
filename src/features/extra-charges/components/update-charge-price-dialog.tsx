"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAction } from "next-safe-action/hooks";
import { toast } from "sonner";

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
import { Button } from "@/components/ui/button";
import { LoadingSwap } from "@/components/ui/loading-swap";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { NumberInput } from "@/components/ui/number-input";
import { DatePicker } from "@/components/date-picker";
import { updateChargePrice } from "../actions/update-charge-price";
import { formatCurrency } from "@/lib/format";
import { z } from "zod";

const schema = z.object({
  newAmount: z.number().positive("Amount must be greater than 0"),
  effectiveDate: z.date(),
});

type FormInput = z.infer<typeof schema>;

interface UpdateChargePriceDialogProps {
  children: React.ReactNode;
  unitExtraChargeId: number;
  chargeName: string;
  unitName: string;
  currentAmount: number;
}

export function UpdateChargePriceDialog({
  children,
  unitExtraChargeId,
  chargeName,
  unitName,
  currentAmount,
}: UpdateChargePriceDialogProps) {
  const [open, setOpen] = React.useState(false);

  const form = useForm<FormInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      newAmount: currentAmount,
      effectiveDate: new Date(),
    },
  });

  const { executeAsync, isPending } = useAction(updateChargePrice, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success(data.message || "Price updated successfully");
        setOpen(false);
        form.reset();
      } else {
        toast.error(data?.message || "Failed to update price");
      }
    },
    onError: (error) => {
      console.error(error);
      toast.error("Failed to update price");
    },
  });

  const onSubmit = async (data: FormInput) => {
    await executeAsync({
      unitExtraChargeId,
      newAmount: data.newAmount,
      effectiveDate: data.effectiveDate,
    });
  };

  const watchedAmount = useWatch({
    control: form.control,
    name: "newAmount",
    defaultValue: currentAmount,
  });
  const hasChanged = watchedAmount !== currentAmount;

  return (
    <Credenza open={open} onOpenChange={setOpen}>
      <CredenzaTrigger asChild>{children}</CredenzaTrigger>
      <CredenzaContent>
        <CredenzaHeader>
          <CredenzaTitle>Update Charge Price</CredenzaTitle>
          <CredenzaDescription>
            Update the price for {chargeName} on {unitName}
          </CredenzaDescription>
        </CredenzaHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CredenzaBody className="space-y-4">
              <div className="rounded-lg bg-muted p-3 text-sm">
                <div className="font-medium">Current Price</div>
                <div className="text-muted-foreground">
                  {formatCurrency(currentAmount, "Ksh")}
                </div>
              </div>

              <FormField
                control={form.control}
                name="newAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>New Amount (Ksh)</FormLabel>
                    <FormControl>
                      <NumberInput
                        placeholder="Enter new amount"
                        value={field.value}
                        onChange={field.onChange}
                        min={0}
                        step={0.01}
                      />
                    </FormControl>
                    {hasChanged && (
                      <FormDescription>
                        Change: {formatCurrency(currentAmount, "Ksh")} →{" "}
                        {formatCurrency(watchedAmount, "Ksh")}
                      </FormDescription>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="effectiveDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Effective Date</FormLabel>
                    <DatePicker
                      date={field.value}
                      onDateChange={(date) => field.onChange(date)}
                    />
                    <FormDescription>
                      The date when this new price takes effect
                    </FormDescription>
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
              <Button type="submit" disabled={isPending || !hasChanged}>
                <LoadingSwap isLoading={isPending}>Update Price</LoadingSwap>
              </Button>
            </CredenzaFooter>
          </form>
        </Form>
      </CredenzaContent>
    </Credenza>
  );
}
