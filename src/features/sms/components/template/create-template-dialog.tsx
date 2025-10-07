"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { createTemplate } from "../../actions/create-template";
import { createTemplateSchema } from "../../schemas/template-schema";
import { MessageTextarea } from "../ui/message-textarea";
import { TemplateEvent } from "@prisma/client";

interface CreateTemplateDialogProps {
  children: React.ReactNode;
  templateEvent: TemplateEvent;
}

type CreateTemplateFormData = z.infer<typeof createTemplateSchema>;

export function CreateTemplateDialog({ children, templateEvent }: CreateTemplateDialogProps) {
  const [open, setOpen] = useState(false);

  const form = useForm<CreateTemplateFormData>({
    resolver: zodResolver(createTemplateSchema),
    defaultValues: {
      name: "",
      content: "",
    },
  });

  const onSubmit = async (data: CreateTemplateFormData) => {
    const result = await createTemplate(data);

    if (result?.data?.success) {
      toast.success(result.data.message);
      setOpen(false);
      form.reset();
    } else {
      toast.error(result?.data?.message ?? "Failed to create template");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create SMS Template</DialogTitle>
          <DialogDescription>
            Create a reusable template with dynamic variables
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 py-2"
          >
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

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={form.formState.isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting
                  ? "Creating..."
                  : "Create Template"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
