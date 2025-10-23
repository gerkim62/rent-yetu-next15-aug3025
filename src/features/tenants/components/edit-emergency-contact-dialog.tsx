"use client";

import {
    Credenza,
    CredenzaBody,
    CredenzaContent,
    CredenzaDescription,
    CredenzaFooter,
    CredenzaHeader,
    CredenzaTitle,
    CredenzaTrigger
} from "@/components/credenza";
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
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil } from "lucide-react";
import { useAction } from "next-safe-action/hooks";
import * as React from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { editEmergencyContact } from "../actions/edit-emergency-contact";

const schema = z.object({
  emergencyContact: z.string().optional(),
});

type InputType = z.input<typeof schema>;

interface EditEmergencyContactDialogProps {
  tenantId: number;
  tenantName: string;
  currentEmergencyContact?: string | null;
  children: React.ReactNode;
}

export function EditEmergencyContactDialog({
  tenantId,
  tenantName,
  currentEmergencyContact,
  children,
}: EditEmergencyContactDialogProps) {
  const [open, setOpen] = React.useState(false);
  const [isEditOn, setIsEditOn] = React.useState(false);
  const form = useForm<InputType>({
    resolver: zodResolver(schema),
    defaultValues: {
      emergencyContact: currentEmergencyContact || "",
    },
  });

  const { execute, isPending } = useAction(editEmergencyContact, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success("Emergency contact updated successfully");
        form.reset({
          emergencyContact: data.payload.emergencyContact || "",
        });
        setIsEditOn(false);
      } else {
        toast.error(data?.message || "Failed to update emergency contact");
      }
    },
    onError: ({ error }) =>
      toast.error(error.serverError || "Unexpected error"),
  });

  const onSubmit = (values: InputType) => {
    execute({
      tenantId,
      emergencyContact: values.emergencyContact || undefined,
    });
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!isPending) {
      setOpen(newOpen);
      if (!newOpen) {
        setIsEditOn(false);
        form.reset({
          emergencyContact: currentEmergencyContact || "",
        });
      }
    }
  };

  return (
    <Credenza open={open} onOpenChange={handleOpenChange}>
      <CredenzaTrigger asChild>{children}</CredenzaTrigger>
      <CredenzaContent className="">
        <CredenzaHeader>
          <CredenzaTitle>Emergency Contact for {tenantName}</CredenzaTitle>
          <CredenzaDescription>
            View or edit emergency contact details.
          </CredenzaDescription>
        </CredenzaHeader>
        <CredenzaBody>
          {isEditOn ? (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="emergencyContact"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Emergency Contact Details</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Enter emergency contact details..."
                          disabled={isPending}
                          rows={6}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex gap-2">
                  <Button
                    type="submit"
                    disabled={isPending}
                    className="min-w-[100px]"
                  >
                    <LoadingSwap isLoading={isPending}>Save</LoadingSwap>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsEditOn(false)}
                    disabled={isPending}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </Form>
          ) : (
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium mb-2">Emergency Contact Details</p>
                <p className="text-sm whitespace-pre-wrap min-h-[100px] p-3 border rounded-md bg-muted/50">
                  {currentEmergencyContact || "No emergency contact set"}
                </p>
              </div>
              <Button
                onClick={() => setIsEditOn(true)}
                variant="outline"
                className="w-full"
              >
                <Pencil className="h-4 w-4 mr-2" />
                Edit Emergency Contact
              </Button>
            </div>
          )}
        </CredenzaBody>
        {!isEditOn && (
          <CredenzaFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Close
            </Button>
          </CredenzaFooter>
        )}
      </CredenzaContent>
    </Credenza>
  );
}