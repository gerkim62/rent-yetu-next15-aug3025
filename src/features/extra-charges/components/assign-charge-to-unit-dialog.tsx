"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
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
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { NumberInput } from "@/components/ui/number-input";
import { assignChargeToUnit } from "../actions/assign-charge-to-unit";
import { z } from "zod";
import { DatePicker } from "@/components/date-picker";

const schema = z.object({
  extraChargeId: z.number().int().positive(),
  amount: z.number().positive("Amount must be greater than 0"),
  startDate: z.date(),
});

type FormInput = z.infer<typeof schema>;

interface AssignChargeToUnitDialogProps {
  children: React.ReactNode;
  unitId: number;
  unitName: string;
  availableCharges: Array<{
    id: number;
    name: string;
    description: string | null;
  }>;
}

export function AssignChargeToUnitDialog({
  children,
  unitId,
  unitName,
  availableCharges,
}: AssignChargeToUnitDialogProps) {
  const [open, setOpen] = React.useState(false);

  const form = useForm<FormInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      extraChargeId: 0,
      amount: 0,
      startDate: new Date(),
    },
  });

  const { executeAsync, isPending } = useAction(assignChargeToUnit, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success(data.message || "Charge assigned successfully");
        setOpen(false);
        form.reset();
      } else {
        toast.error(data?.message || "Failed to assign charge");
      }
    },
    onError: (error) => {
      console.error(error);
      toast.error("Failed to assign charge");
    },
  });

  const onSubmit = async (data: FormInput) => {
    await executeAsync({
      unitId,
      extraChargeId: data.extraChargeId,
      amount: data.amount,
      startDate: data.startDate,
    });
  };

  return (
    <Credenza open={open} onOpenChange={setOpen}>
      <CredenzaTrigger asChild>{children}</CredenzaTrigger>
      <CredenzaContent>
        <CredenzaHeader>
          <CredenzaTitle>Assign Charge to Unit</CredenzaTitle>
          <CredenzaDescription>
            Add an extra charge to {unitName}
          </CredenzaDescription>
        </CredenzaHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CredenzaBody className="space-y-4">
              <FormField
                control={form.control}
                name="extraChargeId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Charge Type</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(parseInt(value, 10))}
                      value={field.value?.toString()}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select a charge" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {availableCharges.length === 0 ? (
                          <div className="px-2 py-3 text-sm text-muted-foreground">
                            No unassigned charge.
                          </div>
                        ) : (
                          availableCharges.map((charge) => (
                            <SelectItem key={charge.id} value={charge.id.toString()}>
                              {charge.name}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount (Ksh)</FormLabel>
                    <FormControl>
                      <NumberInput
                        placeholder="Enter amount"
                        value={field.value}
                        onChange={field.onChange}
                        min={0}
                        step={0.01}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Start Date</FormLabel>
                    <FormControl>
                      <DatePicker
                        date={field.value}
                        onDateChange={field.onChange}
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
              <Button type="submit" disabled={isPending || availableCharges.length === 0}>
                <LoadingSwap isLoading={isPending}>Assign Charge</LoadingSwap>
              </Button>
            </CredenzaFooter>
          </form>
        </Form>
      </CredenzaContent>
    </Credenza>
  );
}
