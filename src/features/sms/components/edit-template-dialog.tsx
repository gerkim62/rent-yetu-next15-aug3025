"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { SmsTemplate } from "@prisma/client";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { updateTemplate } from "../actions/update-template";
import { updateTemplateSchema } from "../schemas/template-schema";
import type { VariableType } from "../types";
import { VariableBadgeList } from "./variable-badge-list";

interface EditTemplateDialogProps {
  children: React.ReactNode;
  template: SmsTemplate;
}

type UpdateTemplateFormData = z.infer<typeof updateTemplateSchema>;

export function EditTemplateDialog({ children, template }: EditTemplateDialogProps) {
  const [open, setOpen] = useState(false);

  const form = useForm<UpdateTemplateFormData>({
    resolver: zodResolver(updateTemplateSchema),
    defaultValues: {
      id: template.id,
      name: template.name,
      content: template.content,
    },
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

  const onSubmit = async (data: UpdateTemplateFormData) => {
    const result = await updateTemplate(data);

    if (result?.data?.success) {
      toast.success(result.data.message);
      setOpen(false);
      form.reset();
    } else {
      toast.error(result?.data?.message ?? "Failed to update template");
    }
  };

  const insertVariable = (variable: VariableType) => {
    const currentContent = form.getValues("content");
    form.setValue("content", `${currentContent}[${variable}]`);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Template</DialogTitle>
          <DialogDescription>
            Update your SMS template
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Template Name</FormLabel>
                  <FormControl>
                    <Input {...field} />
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
                    <Textarea rows={5} {...field} />
                  </FormControl>
                  <VariableBadgeList onInsert={insertVariable} />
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
                {form.formState.isSubmitting ? "Updating..." : "Update Template"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}