"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Link as LinkIcon, Loader2, Sparkles } from "lucide-react";

import { useRouter } from "nextjs-toploader/app";
import React, { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { workspaceSchema, type WorkspaceInput } from "./workspace-schema";

export default function WorkspaceForm() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const form = useForm<WorkspaceInput>({
    resolver: zodResolver(workspaceSchema),
    defaultValues: {
      name: "",
      slug: "",
    },
  });

  // Auto-generate slug from name
  const watchedName = form.watch("name");
  React.useEffect(() => {
    if (watchedName) {
      const generatedSlug =
        watchedName
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, "")
          .replace(/\s+/g, "-")
          .replace(/-+/g, "-")
          .trim() +
        "-" +
        Date.now().toString().slice(-5); // Append last 5 digits of timestamp to ensure uniqueness
      form.setValue("slug", generatedSlug);
    }
  }, [watchedName, form]);

  const onSubmit = async (values: WorkspaceInput) => {
    setIsLoading(true);
    try {
      const { error } = await authClient.organization.create({
        name: values.name,
        slug: values.slug,
        metadata: { createdAt: new Date().toISOString() },
      });

      console.log(error);

      if (error?.status === 401) {
        return router.replace("/auth");
      }

      if (error) {
        form.setError("root", {
          message: error.message ? error.message : "Failed to create workspace",
        });
      }

      // Redirect to the main app
      router.push("/");
    } catch (error) {
      console.error("Error creating workspace:", error);
      // You might want to add toast notification here
      form.setError("root", {
        message:
          error instanceof Error ? error.message : "Failed to create workspace",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                Workspace Name
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="Enter your workspace name..."
                  {...field}
                  disabled={isLoading}
                  className="h-11"
                />
              </FormControl>
              <FormDescription>
                Choose a memorable name for your workspace
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="slug"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center gap-2">
                <LinkIcon className="h-4 w-4" />
                Workspace ID
              </FormLabel>
              <FormControl>
                <div className="flex">
                  <Input
                    placeholder="workspace-slug"
                    {...field}
                    disabled={isLoading}
                    className="h-11"
                  />
                </div>
              </FormControl>
              <FormDescription>
                Auto-generated from the name above.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {form.formState.errors.root && (
          <div className="rounded-md bg-destructive/15 p-3">
            <p className="text-sm text-destructive">
              {form.formState.errors.root.message}
            </p>
          </div>
        )}

        <div className="space-y-4 pt-4">
          <Button
            type="submit"
            className="w-full h-11"
            disabled={isLoading}
            size="lg"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating workspace...
              </>
            ) : (
              <>
                <Building2 className="h-4 w-4" />
                Create Workspace
              </>
            )}
          </Button>

          <p className="text-xs text-muted-foreground text-center">
            By creating a workspace, you agree to our terms of service and
            privacy policy.
          </p>
        </div>
      </form>
    </Form>
  );
}
