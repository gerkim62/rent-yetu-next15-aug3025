"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useAction } from "next-safe-action/hooks";
import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { PaymentMethod, PaymentType } from "@prisma/client";
import { CalendarIcon, Loader2 } from "lucide-react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { recordExtraChargePayment } from "../actions/record-payment";

const formSchema = z.object({
  amount: z.number().positive("Amount must be greater than 0"),
  paidAt: z.date(),
  method: z.nativeEnum(PaymentMethod),
  type: z.nativeEnum(PaymentType),
  description: z.string().optional(),
  reference: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface RecordExtraChargePaymentDialogProps {
  children: React.ReactNode;
  unitExtraChargeId: number;
  chargeName: string;
  unitName: string;
  currentAmount: number;
}

export function RecordExtraChargePaymentDialog({
  children,
  unitExtraChargeId,
  chargeName,
  unitName,
  currentAmount,
}: RecordExtraChargePaymentDialogProps) {
  const [open, setOpen] = React.useState(false);
  const [calendarOpen, setCalendarOpen] = React.useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: currentAmount,
      paidAt: new Date(),
      method: PaymentMethod.CASH,
      type: PaymentType.REAL,
      description: "",
      reference: "",
    },
  });

  const { executeAsync, isPending } = useAction(recordExtraChargePayment, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success(data.message);
        setOpen(false);
        form.reset({
          amount: currentAmount,
          paidAt: new Date(),
          method: PaymentMethod.CASH,
          type: PaymentType.REAL,
          description: "",
          reference: "",
        });
      } else {
        toast.error(data?.message || "Failed to record payment");
      }
    },
    onError: ({ error }) => {
      toast.error(error.serverError || "An unexpected error occurred");
    },
  });

  const onSubmit = async (values: FormValues) => {
    await executeAsync({
      unitExtraChargeId,
      ...values,
    });
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!isPending) {
      setOpen(newOpen);
      if (!newOpen) {
        form.reset();
      }
    }
  };

  // Helper to preserve time when changing date
  const setDateKeepTime = (base: Date, picked: Date) => {
    const withDate = new Date(base);
    withDate.setFullYear(
      picked.getFullYear(),
      picked.getMonth(),
      picked.getDate()
    );
    return withDate;
  };

  const setTimeHHMM = (base: Date, hhmm: string) => {
    const [hh, mm] = hhmm.split(":").map((n) => parseInt(n || "0", 10));
    const next = new Date(base);
    if (hh !== undefined && !Number.isNaN(hh)) next.setHours(hh);
    if (mm !== undefined && !Number.isNaN(mm)) next.setMinutes(mm);
    next.setSeconds(0, 0);
    return next;
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <div onClick={() => setOpen(true)}>{children}</div>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Record Payment</DialogTitle>
          <DialogDescription>
            Record a payment for &ldquo;{chargeName}&rdquo; in unit &ldquo;{unitName}&rdquo;. Payment will be recorded for
            the current active tenant.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Amount */}
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount (Ksh)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="Enter amount"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Payment Date & Time */}
            <FormField
              control={form.control}
              name="paidAt"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Payment Date & Time</FormLabel>
                  <div className="flex gap-2">
                    {/* Date Picker */}
                    <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn(
                              "flex-1 justify-start text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {field.value ? formatDate(field.value) : "Pick date"}
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={(picked) => {
                            if (picked) {
                              field.onChange(setDateKeepTime(field.value, picked));
                              setCalendarOpen(false);
                            }
                          }}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>

                    {/* Time Input */}
                    <Input
                      type="time"
                      className="w-32"
                      value={
                        field.value
                          ? `${String(field.value.getHours()).padStart(2, "0")}:${String(
                              field.value.getMinutes()
                            ).padStart(2, "0")}`
                          : ""
                      }
                      onChange={(e) => {
                        field.onChange(setTimeHHMM(field.value, e.target.value));
                      }}
                    />
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Payment Method */}
            <FormField
              control={form.control}
              name="method"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Payment Method</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select payment method" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value={PaymentMethod.CASH}>Cash</SelectItem>
                      <SelectItem value={PaymentMethod.MOBILE_MONEY}>Mobile Money</SelectItem>
                      <SelectItem value={PaymentMethod.BANK_TRANSFER}>Bank Transfer</SelectItem>
                      <SelectItem value={PaymentMethod.CHEQUE}>Cheque</SelectItem>
                      <SelectItem value={PaymentMethod.ONLINE}>Online</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Reference */}
            <FormField
              control={form.control}
              name="reference"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reference (Optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="Transaction reference or receipt number" {...field} />
                  </FormControl>
                  <FormDescription>
                    Transaction ID, receipt number, or any reference code
                  </FormDescription>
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
                  <FormLabel>Description (Optional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Additional notes about this payment" rows={3} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={isPending}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Record Payment
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
