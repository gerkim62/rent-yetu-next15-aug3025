"use client";

import { Button } from "@/components/ui/button";
import {
  Credenza,
  CredenzaContent,
  CredenzaDescription,
  CredenzaFooter,
  CredenzaHeader,
  CredenzaTitle,
  CredenzaTrigger,
  CredenzaBody,
} from "@/components/credenza";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import updateTemplate from "@/features/sms/actions/update-template";
import { MessageTextarea } from "@/features/sms/components/ui/message-textarea";
import { buildUpdateTemplateSchema, UpdateTemplateInput } from "@/features/sms/schemas/template-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { SmsTemplate } from "@prisma/client";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAction } from "next-safe-action/hooks";


interface EditTemplateDialogProps {
  children: React.ReactNode;
  template: SmsTemplate;
}


export function EditTemplateDialog({
  children,
  template,
}: EditTemplateDialogProps) {
  const [open, setOpen] = useState(false);

  const updateTemplateSchema = buildUpdateTemplateSchema(template.event);

  const form = useForm<UpdateTemplateInput>({
    resolver: zodResolver(updateTemplateSchema),
    defaultValues: {
      id: template.id,
      name: template.name,
      content: template.content,
    },
  });

  const { execute, isExecuting } = useAction(updateTemplate, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success(data.message);
        setOpen(false);
        form.reset();
      } else {
        toast.error(data?.message ?? "Failed to update template");
      }
    },
    onError: ({ error }) =>
      toast.error(error.serverError || "An unexpected error occurred"),
  });

  useEffect(() => {
    if (open) {
      form.reset({
        id: template.id,
        name: template.name,
        content: template.content,
      });
    }
  }, [template, open, form]);

  return (
    <Credenza open={open} onOpenChange={setOpen}>
      <CredenzaTrigger asChild>{children}</CredenzaTrigger>
      <CredenzaContent className="max-w-2xl">
        <CredenzaHeader>
          <CredenzaTitle>Edit Template</CredenzaTitle>
          <CredenzaDescription>Update your SMS template</CredenzaDescription>
        </CredenzaHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(execute)}
            className="space-y-4"
          >
            <CredenzaBody className="space-y-4 py-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Template Name</FormLabel>
                    <FormControl>
                      <Input
                        disabled={
                          template.event !== "general"
                        }
                        {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Template Content</FormLabel>
                    <FormControl>
                      <MessageTextarea
                        event={template.event}
                        value={field.value}
                        onChange={field.onChange}
                        rows={5}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CredenzaBody>

            <CredenzaFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isExecuting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isExecuting}>
                {isExecuting
                  ? "Updating..."
                  : "Update Template"}
              </Button>
            </CredenzaFooter>
          </form>
        </Form>
      </CredenzaContent>
    </Credenza>
  );
}