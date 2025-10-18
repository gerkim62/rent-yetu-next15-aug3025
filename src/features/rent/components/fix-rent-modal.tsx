"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAction } from "next-safe-action/hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Credenza,
  CredenzaContent,
  CredenzaFooter,
  CredenzaHeader,
  CredenzaTitle,
  CredenzaTrigger,
  CredenzaBody,
} from "@/components/credenza";
import { AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { fixRent } from "../actions/fix-rent";
import { fixRentSchema } from "../schemas/rent";
import { Rent } from "@prisma/client";
import { formatDate } from "@/lib/format";

type InputType = z.input<typeof fixRentSchema>;

interface FixRentModalProps {
  children: React.ReactNode;
  rent: Rent;
}

export function FixRentModal({ children, rent }: FixRentModalProps) {
  const [open, setOpen] = React.useState(false);
  const form = useForm<InputType>({
    resolver: zodResolver(fixRentSchema),
    defaultValues: {
      id: rent.id,
      amount: rent.amount,
    },
  });

  const { execute, isPending } = useAction(fixRent, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success("Historical rent amount corrected successfully");
        setOpen(false);
      } else {
        toast.error(data?.message || "Failed to correct rent amount");
      }
    },
    onError: ({ error }) =>
      toast.error(error.serverError || "Unexpected error"),
  });

  const onSubmit = (values: InputType) => execute(values);

  return (
    <Credenza open={open} onOpenChange={(v) => !isPending && setOpen(v)}>
      <CredenzaTrigger asChild>{children}</CredenzaTrigger>
      <CredenzaContent>
        <CredenzaHeader>
          <CredenzaTitle>Correct Historical Rent Amount</CredenzaTitle>
        </CredenzaHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <CredenzaBody className="space-y-4">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                This action corrects a mistake in a historical rent record. Use this only when a rent amount was entered incorrectly in the past. To set new rent amounts going forward, use the &quot;Add Rent&quot; option.
              </AlertDescription>
            </Alert>

            <div className="space-y-2">
              <Label>Effective From</Label>
              <Input type="text" value={formatDate(rent.validFrom)} disabled />
            </div>

            <div className="space-y-2">
              <Label>Effective Until</Label>
              <Input
                type="text"
                value={
                  rent.validUntil ? formatDate(rent.validUntil) : "Unspecified"
                }
                disabled
              />
            </div>

            <div className="space-y-2">
              <Label>Amount</Label>
              <Input
                type="number"
                step="0.01"
                {...form.register("amount")}
                autoFocus
                disabled={isPending}
              />
              {form.formState.errors.amount && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.amount.message}
                </p>
              )}
            </div>
          </CredenzaBody>

          <CredenzaFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              Correct Amount
            </Button>
          </CredenzaFooter>
        </form>
      </CredenzaContent>
    </Credenza>
  );
}