"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAction } from "next-safe-action/hooks";
import { toast } from "sonner";
import { ChargeFrequencyType } from "@prisma/client";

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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { NumberInput } from "@/components/ui/number-input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { getReadableActionResult } from "@/lib/safe-action";
import { addExtraCharge } from "../actions/add-extra-charge";
import { editExtraCharge } from "../actions/edit-extra-charge";
import {
  createExtraChargeSchema,
  type CreateExtraChargeInput,
} from "../schemas/create-extra-charge-schema";

interface ExtraCharge {
  id: number;
  name: string;
  description: string | null;
  frequency: {
    type: ChargeFrequencyType;
    interval: number | null;
  };
}

interface UpsertExtraChargeProps {
  children: React.ReactNode;
  extraCharge?: ExtraCharge;
}

export function UpsertExtraCharge({
  children,
  extraCharge,
}: UpsertExtraChargeProps) {
  const [open, setOpen] = React.useState(false);
  const isEditing = Boolean(extraCharge);

  const isRecurring = extraCharge
    ? extraCharge.frequency.type !== ChargeFrequencyType.ONCE
    : false;

  const form = useForm<CreateExtraChargeInput>({
    resolver: zodResolver(createExtraChargeSchema),
    defaultValues: {
      name: extraCharge?.name ?? "",
      description: extraCharge?.description ?? "",
      isRecurring: isRecurring,
      frequencyType: extraCharge?.frequency.type ?? ChargeFrequencyType.MONTH,
      frequencyInterval: extraCharge?.frequency.interval ?? 1,
    },
  });

  const watchIsRecurring = useWatch({
    control: form.control,
    name: "isRecurring",
  });

  // Update frequencyType when isRecurring changes
  React.useEffect(() => {
    if (!watchIsRecurring) {
      form.setValue("frequencyType", ChargeFrequencyType.ONCE);
      form.setValue("frequencyInterval", undefined);
    } else if (form.getValues("frequencyType") === ChargeFrequencyType.ONCE) {
      form.setValue("frequencyType", ChargeFrequencyType.MONTH);
      form.setValue("frequencyInterval", 1);
    }
  }, [watchIsRecurring, form]);

  const { executeAsync: executeAdd, isPending: isAdding } =
    useAction(addExtraCharge);
  const { executeAsync: executeEdit, isPending: isUpdating } =
    useAction(editExtraCharge);

  const isPending = isAdding || isUpdating;

  const onSubmit = async (values: CreateExtraChargeInput) => {
    if (isEditing && !extraCharge) {
      toast.error("Invalid state: editing without charge data");
      return;
    }

      const result =
          isEditing && extraCharge
              ? await executeEdit({
                  id: extraCharge.id,
                  ...values,
              })
              : await executeAdd(values);

    const readable = getReadableActionResult(result);

    if (readable.success) {
      toast.success(readable.message);
      setOpen(false);
      form.reset();
    } else {
      toast.error(readable.message);
    }
  };

  return (
    <Credenza open={open} onOpenChange={setOpen}>
      <CredenzaTrigger asChild>{children}</CredenzaTrigger>
      <CredenzaContent>
        <CredenzaHeader>
          <CredenzaTitle>
            {isEditing ? "Edit Extra Charge" : "Add Extra Charge"}
          </CredenzaTitle>
          <CredenzaDescription>
            {isEditing
              ? "Update the details of this extra charge"
              : "Create a new extra charge template"}
          </CredenzaDescription>
        </CredenzaHeader>
        <CredenzaBody>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
                          className="space-y-3"
              id="upsert-extra-charge-form"
            >
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Charge Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., Security Fee"
                        {...field}
                        disabled={isPending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe what this charge covers"
                        {...field}
                        disabled={isPending}
                        rows={3}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="isRecurring"
                render={({ field }) => (
                    <FormItem className="space-y-2">
                    <FormLabel>Frequency</FormLabel>
                    <FormControl>
                      <RadioGroup
                                onValueChange={(value) =>
                                    field.onChange(value === "recurring")
                                }
                        value={field.value ? "recurring" : "once"}
                        disabled={isPending}
                                className="grid grid-cols-2 gap-2"
                      >
                                <div
                                    className={`relative flex items-center space-x-2 rounded-md border px-3 py-1.5 transition-colors hover:bg-accent cursor-pointer ${!field.value
                                        ? "border-primary bg-primary/5"
                                        : "border-input"
                                        }`}
                                >
                          <RadioGroupItem value="once" id="once" />
                                    <Label
                                        htmlFor="once"
                                        className="flex-1 cursor-pointer font-normal text-sm"
                                    >
                                        One-time
                          </Label>
                        </div>
                                <div
                                    className={`relative flex items-center space-x-2 rounded-md border px-3 py-1.5 transition-colors hover:bg-accent cursor-pointer ${field.value
                                        ? "border-primary bg-primary/5"
                                        : "border-input"
                                        }`}
                                >
                          <RadioGroupItem value="recurring" id="recurring" />
                                    <Label
                                        htmlFor="recurring"
                                        className="flex-1 cursor-pointer font-normal text-sm"
                                    >
                            Recurring
                          </Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {watchIsRecurring && (
                              <div className="flex items-center gap-2"> {/* compact inline "Every [n] [period]" */}
                  <FormField
                    control={form.control}
                    name="frequencyInterval"
                    render={({ field }) => (
                        <FormItem className="flex-none w-28">
                            {/* visual label (small) + hidden FormLabel for a11y */}
                            <FormLabel className="sr-only">Every</FormLabel>
                            <div className="flex items-center space-x-2">
                                <span className="text-sm text-muted-foreground">Every</span>
                                <FormControl>
                                    <NumberInput
                                        placeholder="1"
                                        {...field}
                                        disabled={isPending}
                                        min={1}
                                        className="h-8"
                                    />
                                </FormControl>
                            </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="frequencyType"
                    render={({ field }) => (
                      <FormItem className="flex-1">
                            <FormLabel className="sr-only">Period</FormLabel>
                            <FormControl>
                                <Select
                                    onValueChange={field.onChange}
                                    value={field.value}
                                    disabled={isPending}
                                >
                                    <SelectTrigger className="h-8">
                              <SelectValue placeholder="Period" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value={ChargeFrequencyType.DAY}>
                                            Day(s)
                                        </SelectItem>
                                        <SelectItem value={ChargeFrequencyType.WEEK}>
                                            Week(s)
                                        </SelectItem>
                                        <SelectItem value={ChargeFrequencyType.MONTH}>
                                            Month(s)
                                        </SelectItem>
                                        <SelectItem value={ChargeFrequencyType.YEAR}>
                                            Year(s)
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}
            </form>
          </Form>
        </CredenzaBody>
        <CredenzaFooter>
          <CredenzaClose asChild>
            <Button variant="outline" disabled={isPending}>
              Cancel
            </Button>
          </CredenzaClose>
          <Button
            type="submit"
            form="upsert-extra-charge-form"
            disabled={isPending}
          >
            <LoadingSwap isLoading={isPending}>
              {isEditing ? "Update" : "Create"}
            </LoadingSwap>
          </Button>
        </CredenzaFooter>
      </CredenzaContent>
    </Credenza>
  );
}