"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { z } from "zod";
import { parseAsBoolean, useQueryState } from "nuqs";

import {
  Credenza,
  CredenzaTrigger,
  CredenzaContent,
  CredenzaHeader,
  CredenzaTitle,
  CredenzaFooter,
  CredenzaBody,
  CredenzaClose,
} from "@/components/credenza";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import MultipleSelector, { Option } from "@/components/ui/multiple-selector";
import { addExpense } from "../actions/add-expense";
import { addExpenseSchema } from "../schemas/add-expense";
import { searchProperties } from "../actions/search-properties";
import { searchUnits } from "../actions/search-units";
import { getReadableActionResult } from "@/lib/safe-action";
import { toast } from "sonner";
import { NumberInput } from "@/components/ui/number-input";
import { isNumber } from "@/types/utils";
import { useAction } from "next-safe-action/hooks";

interface AddExpenseModalProps {
  children: React.ReactNode;
}

export function AddExpenseModal({ children }: AddExpenseModalProps) {
  const [open, setOpen] = useQueryState(
    "add-expense",
    parseAsBoolean.withDefault(false).withOptions({
      history: "push",
    })
  );
  const form = useForm({
    resolver: zodResolver(addExpenseSchema),
    defaultValues: {
      amount: 0,
      description: "",
      date: undefined,
      affectedPropertyIds: [],
      affectedUnitIds: [],
    },
  });

  const [selectedProperties, setSelectedProperties] = useState(
    new Map<number, string>()
  );
  const [selectedUnits, setSelectedUnits] = useState(new Map<number, string>());

  const { execute, isPending } = useAction(addExpense, {
    onSuccess: (data) => {
      const { message, success } = getReadableActionResult(data);
      if (success) {
        toast.success(message || "Expense added successfully");
        form.reset();
        setOpen(false);
      } else {
        toast.error(message || "Failed to add expense");
      }
    },
    onError: (error) => {
      console.error(error);
      toast.error("Failed to add expense");
    },
  });

  async function onSubmit(values: z.infer<typeof addExpenseSchema>) {
    console.log("Submit values:", values);
    execute(values);
  }

  return (
    <Credenza
      open={open}
      onOpenChange={(newOpen) => {
        if (!isPending) {
          setOpen(newOpen);
        }
      }}
    >
      <CredenzaTrigger asChild>{children}</CredenzaTrigger>
      <CredenzaContent className="max-w-lg">
        <CredenzaHeader>
          <CredenzaTitle>Add Expense</CredenzaTitle>
        </CredenzaHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <CredenzaBody>
              <div className="space-y-4">
                {/* Amount */}
                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Amount</FormLabel>
                      <FormControl>
                        <NumberInput
                          step="0.01"
                          {...field}
                          value={
                            isNumber(field.value) ? field.value : undefined
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Description */}
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Input placeholder="Optional description" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Date */}
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              className={cn(
                                "pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value
                                ? format(field.value, "PPP")
                                : "Pick a date"}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent align="start" className="p-0">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            autoFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Affected Properties (MultipleSelector) */}
                <FormField
                  control={form.control}
                  name="affectedPropertyIds"
                  render={({ field }) => {
                    // field.value is number[], but MultipleSelector works with Option[].
                    // We'll convert back and forth.
                    const currentOptions: Option[] = field.value.map(
                      (idNum) => ({
                        value: String(idNum),
                        label: selectedProperties.get(idNum) || String(idNum),
                      })
                    );

                    return (
                      <FormItem>
                        <FormLabel>Affected Properties</FormLabel>
                        <FormControl>
                          <MultipleSelector
                            value={currentOptions}
                            placeholder="Search properties…"
                            delay={500} // debounce time
                            onSearch={async (q) => {
                              const res = await searchProperties({ query: q });
                              const { message, success } =
                                getReadableActionResult(res);

                              if (!success) toast.error(message);

                              return (res.data?.payload || []).map((prop) => ({
                                label: prop.name,
                                value: prop.id.toString(),
                              }));
                            }}
                            onChange={(opts) => {
                              const ids = opts.map((opt) =>
                                parseInt(opt.value, 10)
                              );
                              field.onChange(ids);
                              const newMap = new Map<number, string>();
                              opts.forEach((opt) =>
                                newMap.set(parseInt(opt.value), opt.label)
                              );
                              setSelectedProperties(newMap);
                            }}
                            loadingIndicator={
                              <div className="flex items-center">
                                <Loader2 className="h-4 w-4 animate-spin mr-2" />{" "}
                                Searching...
                              </div>
                            }
                            emptyIndicator={
                              <div className="text-muted-foreground">
                                No matches
                              </div>
                            }
                            triggerSearchOnFocus={true}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />

                {/* Affected Units (MultipleSelector) */}
                <FormField
                  control={form.control}
                  name="affectedUnitIds"
                  render={({ field }) => {
                    const currentOptions: Option[] = field.value.map(
                      (idNum) => ({
                        value: String(idNum),
                        label: selectedUnits.get(idNum) || String(idNum),
                      })
                    );

                    return (
                      <FormItem>
                        <FormLabel>Affected Units</FormLabel>
                        <FormControl>
                          <MultipleSelector
                            value={currentOptions}
                            placeholder="Search units…"
                            delay={500}
                            onSearch={async (q) => {
                              const res = await searchUnits({ query: q });
                              const { message, success } =
                                getReadableActionResult(res);

                              if (!success) toast.error(message);

                              return (res.data?.payload || []).map((unit) => ({
                                label: unit.name,
                                value: unit.id.toString(),
                              }));
                            }}
                            onChange={(opts) => {
                              const ids = opts.map((opt) =>
                                parseInt(opt.value, 10)
                              );
                              field.onChange(ids);
                              const newMap = new Map<number, string>();
                              opts.forEach((opt) =>
                                newMap.set(parseInt(opt.value), opt.label)
                              );
                              setSelectedUnits(newMap);
                            }}
                            loadingIndicator={
                              <div className="flex items-center">
                                <Loader2 className="h-4 w-4 animate-spin mr-2" />{" "}
                                Searching...
                              </div>
                            }
                            emptyIndicator={
                              <div className="text-muted-foreground">
                                No matches
                              </div>
                            }
                            triggerSearchOnFocus={true}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />
              </div>
            </CredenzaBody>

            <CredenzaFooter>
              <CredenzaClose asChild>
                <Button type="button" variant="outline" disabled={isPending}>
                  Cancel
                </Button>
              </CredenzaClose>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Adding Expense..." : "Add Expense"}
              </Button>
            </CredenzaFooter>
          </form>
        </Form>
      </CredenzaContent>
    </Credenza>
  );
}
