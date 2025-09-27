"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format, isDate } from "date-fns";
import { z } from "zod";

import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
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
import { CalendarIcon } from "lucide-react";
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
  const form = useForm({
    resolver: zodResolver(editExpenseSchema),
    defaultValues: {
      id: expense.id,
      amount: expense.amount,
      description: expense.description ?? "",
      date: expense.date ? new Date(expense.date) : undefined,
      affectedPropertyIds: expense.affectedProperties.map((p) => p.id),
      affectedUnitIds: expense.affectedUnits.map((u) => u.id),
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

  async function onSubmit(values: z.infer<typeof editExpenseSchema>) {
    console.log("Submit values:", values);
    await editExpense(values);
  }

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Expense</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                        selected={isDate(field.value) ? field.value : undefined}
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
                const currentOptions: Option[] = expense.affectedProperties
                  .filter((p) => field.value.includes(p.id))
                  .map((p) => ({
                    value: String(p.id),
                    label: p.name,
                  }));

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
                        }}
                        loadingIndicator={<div>Loading...</div>}
                        emptyIndicator={<div>No matches</div>}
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
                const currentOptions: Option[] = expense.affectedUnits
                  .filter((u) => field.value.includes(u.id))
                  .map((u) => ({
                    value: String(u.id),
                    label: u.name,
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
                        }}
                        loadingIndicator={<div>Loading...</div>}
                        emptyIndicator={<div>No matches</div>}
                        triggerSearchOnFocus={true}

                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                );
              }}
            />

            <DialogFooter>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
