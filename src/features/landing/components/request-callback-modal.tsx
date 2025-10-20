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
import { LoadingSwap } from "@/components/ui/loading-swap";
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
import { Copy, Phone, CheckCircle } from "lucide-react";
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
    const [submittedRequestId, setSubmittedRequestId] = useState<number | null>(null);
    const [copied, setCopied] = useState(false);
    const form = useForm<RequestCallbackInput>({
        resolver: zodResolver(requestCallbackSchema),
        defaultValues: {
            name: "",
            email: "",
            phone: "",
            message: "",
        },
    });

    const { execute, isExecuting } = useAction(requestCallbackAction, {
        onSuccess: ({ data }) => {
            if (data?.success) {
                const requestId = data.payload?.requestId;
                if (requestId) {
                    setSubmittedRequestId(requestId);
                } else {
                    toast.success(data.message);
                    form.reset();
                    setOpen(false);
                }
            } else {
                toast.error(data?.message || "Failed to submit callback request");
            }
        },
        onError: ({ error }) =>
            toast.error(error.serverError || "An unexpected error occurred"),
    });

    const handleOpenChange = (newOpen: boolean) => {
        if (!newOpen) {
            handleClose();
        } else {
            setOpen(true);
        }
    };

    const handleClose = () => {
        setOpen(false);
        setSubmittedRequestId(null);
        form.reset();
    };

    const copyToClipboard = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            toast.error("Failed to copy to clipboard");
        }
    };

    return (
        <Credenza open={open} onOpenChange={handleOpenChange}>
            <CredenzaTrigger asChild>
                {children}
            </CredenzaTrigger>
            <CredenzaContent>
                {submittedRequestId ? (
                    // Success View
                    <>
                        <CredenzaHeader>
                            <CredenzaTitle className="flex items-center gap-2 text-primary">
                                <CheckCircle className="h-5 w-5" />
                                Request Submitted Successfully!
                            </CredenzaTitle>
                            <CredenzaDescription>
                                We&apos;ve received your callback request and will get back to you soon.
                            </CredenzaDescription>
                        </CredenzaHeader>
                        <CredenzaBody>
                            <div className="text-center space-y-4">
                                <div className="p-4 bg-muted rounded-lg">
                                    <p className="text-sm text-muted-foreground mb-2">Your Request ID</p>
                                    <div className="flex items-center justify-center gap-2">
                                        <code className="text-lg font-mono font-semibold bg-background px-3 py-1 rounded border">
                                            #{submittedRequestId}
                                        </code>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => copyToClipboard(`#${submittedRequestId}`)}
                                            className="h-8 w-8 p-0"
                                        >
                                            {copied ? (
                                                <CheckCircle className="h-4 w-4 text-primary" />
                                            ) : (
                                                <Copy className="h-4 w-4" />
                                            )}
                                        </Button>
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-2">
                                        Keep this ID for your reference
                                    </p>
                                </div>
                            </div>
                        </CredenzaBody>
                        <CredenzaFooter>
                            <CredenzaClose asChild>
                                <Button>Close</Button>
                            </CredenzaClose>
                        </CredenzaFooter>
                    </>
                ) : (
                    // Form View
                    <>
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
                                                        disabled={isExecuting}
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
                                                        disabled={isExecuting}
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
                                                        disabled={isExecuting}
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
                                                        disabled={isExecuting}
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
                                <Button type="button" variant="outline" disabled={isExecuting}>
                                    Cancel
                                </Button>
                            </CredenzaClose>
                            <Button
                                type="submit"
                                disabled={isExecuting}
                                onClick={form.handleSubmit(execute)}
                            >
                                <LoadingSwap isLoading={isExecuting}>
                                    Request Callback
                                </LoadingSwap>
                            </Button>
                        </CredenzaFooter>
                    </>
                )}
            </CredenzaContent>
        </Credenza>
    );
}