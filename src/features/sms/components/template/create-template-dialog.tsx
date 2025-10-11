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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { TemplateEvent } from "@prisma/client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useAction } from "next-safe-action/hooks";
import { createTemplate } from "../../actions/create-template";
import { CreateTemplateInput, buildCreateTemplateSchema } from "../../schemas/template-schema";
import { MessageTextarea } from "../ui/message-textarea";

interface CreateTemplateDialogProps {
  children: React.ReactNode;
  templateEvent: TemplateEvent;
}

export function CreateTemplateDialog({ children, templateEvent }: CreateTemplateDialogProps) {

  const newTemplateSchema = buildCreateTemplateSchema(templateEvent);

  const [open, setOpen] = useState(false);

  const form = useForm<CreateTemplateInput>({
    resolver: zodResolver(newTemplateSchema),
    defaultValues: {
      name: "",
      content: "",
    },
  });

  const { execute, isPending } = useAction(createTemplate, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success(data.message);
        setOpen(false);
        form.reset();
      } else {
        toast.error(data?.message ?? "Failed to create template");
      }
    },
    onError: ({ error }) =>
      toast.error(error.serverError || "An unexpected error occurred"),
  });

  return (
    <Credenza open={open} onOpenChange={setOpen}>
      <CredenzaTrigger asChild>{children}</CredenzaTrigger>
      <CredenzaContent className="max-w-2xl">
        <CredenzaHeader>
          <CredenzaTitle>Create SMS Template</CredenzaTitle>
          <CredenzaDescription>
            Create a reusable template with dynamic variables
          </CredenzaDescription>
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
                      <Input placeholder="e.g., Payment Reminder" {...field} />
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
                        event={templateEvent}
                        value={field.value}
                        onChange={field.onChange}
                        rows={5}
                        placeholder="Dear [TenantName]..."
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
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending
                  ? "Creating..."
                  : "Create Template"}
              </Button>
            </CredenzaFooter>
          </form>
        </Form>
      </CredenzaContent>
    </Credenza>
  );
}