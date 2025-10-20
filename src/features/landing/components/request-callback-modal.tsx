"use client";

import {
  Credenza,
  CredenzaBody,
  CredenzaClose,
  CredenzaContent,
  CredenzaDescription,
  CredenzaFooter,
  CredenzaHeader,
  CredenzaTitle,
  CredenzaTrigger,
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Phone } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { requestCallbackAction } from "../actions/request-callback";
import { requestCallbackSchema, type RequestCallbackInput } from "../schemas/request-callback";
import { useAction } from "next-safe-action/hooks";

type Props = {
  children: React.ReactNode;
};

export default function RequestCallbackModal({ children }: Props) {
  const [open, setOpen] = useState(false);
  const form = useForm<RequestCallbackInput>({
    resolver: zodResolver(requestCallbackSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      message: "",
    },
  });

  const { execute, isPending } = useAction(requestCallbackAction, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success(data.message);
        form.reset();
        setOpen(false);
      } else {
        toast.error(data?.message || "Failed to submit callback request");
      }
    },
    onError: ({ error }) =>
      toast.error(error.serverError || "An unexpected error occurred"),
  });

  return (
    <Credenza open={open} onOpenChange={setOpen}>
      <CredenzaTrigger asChild>
        {children}
      </CredenzaTrigger>
      <CredenzaContent>
        <CredenzaHeader>
          <CredenzaTitle className="flex items-center gap-2">
            <Phone className="h-5 w-5" />
            Request a Callback
          </CredenzaTitle>
          <CredenzaDescription>
            Leave your details and we&apos;ll call you back to discuss your rental needs.
          </CredenzaDescription>
        </CredenzaHeader>
        <CredenzaBody scrollAreaClassName="">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(execute)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter your full name"
                        disabled={isPending}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="your.email@example.com"
                        type="email"
                        disabled={isPending}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="+1 (555) 123-4567"
                        type="tel"
                        disabled={isPending}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Message (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Tell us about your rental needs..."
                        className="min-h-[80px]"
                        disabled={isPending}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </form>
          </Form>
        </CredenzaBody>
        <CredenzaFooter>
          <CredenzaClose asChild>
            <Button type="button" variant="outline" disabled={isPending}>
              Cancel
            </Button>
          </CredenzaClose>
          <Button
            type="submit"
            disabled={isPending}
            onClick={form.handleSubmit(execute)}
          >
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Request Callback
          </Button>
        </CredenzaFooter>
      </CredenzaContent>
    </Credenza>
  );
}