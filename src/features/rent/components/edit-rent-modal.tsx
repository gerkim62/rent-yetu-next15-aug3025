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
import { editRent } from "../actions/edit-rent";
import { editRentSchema } from "../schemas/rent";
import { Rent } from "@prisma/client";
import { formatDate } from "@/lib/format";

type InputType = z.input<typeof editRentSchema>;

interface EditRentModalProps {
  children: React.ReactNode;
  rent: Rent;
}

export function EditRentModal({ children, rent }: EditRentModalProps) {
  const [open, setOpen] = React.useState(false);
  const form = useForm<InputType>({
    resolver: zodResolver(editRentSchema),
    defaultValues: {
      id: rent.id,
      amount: rent.amount,
    },
  });

  const { execute, isPending } = useAction(editRent, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success("Rent updated successfully");
        setOpen(false);
      } else {
        toast.error(data?.message || "Failed to update rent");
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
          <CredenzaTitle>Adjust Historical Rent</CredenzaTitle>
        </CredenzaHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <CredenzaBody className="space-y-4">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                You cannot change the effective date of an existing rent. To set
                a new rent amount going forward, please use the &quot;Update Rent&quot;
                option.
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
              Save Changes
            </Button>
          </CredenzaFooter>
        </form>
      </CredenzaContent>
    </Credenza>
  );
}