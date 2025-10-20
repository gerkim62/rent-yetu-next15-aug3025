"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { isDate } from "date-fns";
import { format } from "date-fns-tz";
import { z } from "zod";


import {
  Credenza,
  CredenzaTrigger,
  CredenzaContent,
  CredenzaHeader,
  CredenzaTitle,
  CredenzaBody,
  CredenzaFooter,
} from "@/components/credenza";
import { Button } from "@/components/ui/button";
import { LoadingSwap } from "@/components/ui/loading-swap";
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
import { Expense } from "@prisma/client";
import { editExpense } from "../actions/edit-expense";
import { editExpenseSchema } from "../schemas/edit-expense";
import { searchProperties } from "../actions/search-properties";
import { searchUnits } from "../actions/search-units";
import { getReadableActionResult } from "@/lib/safe-action";
import { toast } from "sonner";
import { NumberInput } from "@/components/ui/number-input";
import { isNumber } from "@/types/utils";
import { useAction } from "next-safe-action/hooks";

// Types for your expense with relations
type ExpenseWithRelations = Expense & {
  affectedProperties: { id: number; name: string }[];
  affectedUnits: { id: number; name: string }[];
};

interface EditExpenseModalProps {
  children: React.ReactNode;
  expense: ExpenseWithRelations;
}

export function EditExpenseModal({ children, expense }: EditExpenseModalProps) {
  const [open, setOpen] = React.useState(false);
  const form = useForm({
    resolver: zodResolver(editExpenseSchema),
    defaultValues: {
      id: expense.id,
      amount: expense.amount,
      description: expense.description ?? "",
      date: expense.date,
      affectedPropertyIds: expense.affectedProperties.map((p) => p.id),
      affectedUnitIds: expense.affectedUnits.map((u) => u.id),
    },
  });

  const [selectedProperties, setSelectedProperties] = React.useState(
    new Map(expense.affectedProperties.map((p) => [p.id, p.name]))
  );
  const [selectedUnits, setSelectedUnits] = React.useState(
    new Map(expense.affectedUnits.map((u) => [u.id, u.name]))
  );
  const [calendarOpen, setCalendarOpen] = React.useState(false);

  const { execute, isExecuting } = useAction(editExpense, {
    onSuccess: (data) => {
      const { message, success } = getReadableActionResult(data);
      if (success) {
        toast.success(message || "Expense updated successfully");
        form.reset();
        setOpen(false);
      } else {
        toast.error(message || "Failed to update expense");
      }
    },
    onError: (error) => {
      console.error(error);
      toast.error("Failed to update expense");
    },
  });

  async function onSubmit(values: z.infer<typeof editExpenseSchema>) {
    console.log("Submit values:", values);
    execute(values);
  }

  return (
    <div>
      <div
        className="__edit-expense-modal-trigger"
        onClick={() => {
          if (!isExecuting) setOpen(true);
        }}
      >
        {children}
      </div>
      <Credenza
        open={open}
        onOpenChange={(newOpen) => {
          if (!isExecuting) {
            setOpen(newOpen);
          }
        }}
      >
        <CredenzaTrigger
          className="__edit-expense-modal-trigger [&:nth-child(2)]:hidden"
          asChild
        >
          {children}
        </CredenzaTrigger>
        <CredenzaContent className="max-w-lg">
          <CredenzaHeader>
            <CredenzaTitle>Edit Expense</CredenzaTitle>
          </CredenzaHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <CredenzaBody className="space-y-4">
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
                          value={isNumber(field.value) ? field.value : undefined}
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
                      <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              className={cn(
                                "pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {isDate(field.value)
                                ? format(field.value, "PPP")
                                : "Pick a date"}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent align="start" className="p-0">
                          <Calendar
                            mode="single"
                            selected={
                              isDate(field.value) ? field.value : undefined
                            }
                            onSelect={(date) => { field.onChange(date); setCalendarOpen(false); }}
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
                    const currentOptions: Option[] = field.value.map((idNum) => ({
                      value: String(idNum),
                      label: selectedProperties.get(idNum) || String(idNum),
                    }));

                    return (
                      <FormItem>
                        <FormLabel>Affected Properties</FormLabel>
                        <FormControl>
                          <MultipleSelector
                            value={currentOptions}
                            placeholder="Search properties…"
                            delay={500}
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
                    const currentOptions: Option[] = field.value.map((idNum) => ({
                      value: String(idNum),
                      label: selectedUnits.get(idNum) || String(idNum),
                    }));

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
              </CredenzaBody>

              <CredenzaFooter>
                <Button type="submit" disabled={isExecuting}>
                  <LoadingSwap isLoading={isExecuting}>
                    Save Changes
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