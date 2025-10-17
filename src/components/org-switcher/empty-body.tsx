"use client";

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
import { authClient } from "@/lib/auth-client";
import {
  workspaceSchema,
  type WorkspaceInput,
} from "@/shared/schemas/workspace";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

interface EmptyBodyProps {
  onWorkspaceCreated: () => void;
}

export function EmptyBody({ onWorkspaceCreated }: EmptyBodyProps) {
  const [isLoading, setIsLoading] = useState(false);

  const { data: session, isPending } = authClient.useSession();

  const suggestedWorkspaceName = session?.user?.name
    ? `${session.user.name.split(" ")[0]}'s Workspace`
    : "My Workspace";

  const form = useForm<WorkspaceInput>({
    resolver: zodResolver(workspaceSchema),
    defaultValues: {
      name: suggestedWorkspaceName,
    },
  });

  useEffect(() => {
    if (session?.user?.name) {
      const newName = `${session.user.name.split(" ")[0]}'s Workspace`;
      form.setValue("name", newName);
    }
  }, [session?.user?.name, form]);

  const onSubmit = async (values: WorkspaceInput) => {
    setIsLoading(true);
    try {
      // Generate slug from name
      const generatedSlug =
        values.name
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, "")
          .replace(/\s+/g, "-")
          .replace(/-+/g, "-")
          .trim() +
        "-" +
        Math.random().toString(36).substring(2, 7); // Append random string for uniqueness

      const { error, data } = await authClient.organization.create({
        name: values.name,
        slug: generatedSlug,
        metadata: { createdAt: new Date().toISOString() },
      });

      if (error?.status === 401) {
        form.setError("root", {
          message: "Authentication required. Please log in again.",
        });
        return;
      }

      if (error) {
        form.setError("root", {
          message: error.message || "Failed to create workspace",
        });
        return;
      }

      // Set the newly created workspace as active
      if (data?.id) {
        await authClient.organization.setActive({
          organizationId: data.id,
        });
      }

      // Refresh the organizations list
      onWorkspaceCreated();
    } catch (error) {
      console.error("Error creating workspace:", error);
      form.setError("root", {
        message:
          error instanceof Error ? error.message : "Failed to create workspace",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="py-2">
      {isPending ? (
        <div className="flex items-center justify-center">
          <Loader2 className="h-4 w-4 animate-spin mr-2" />
          Loading...
        </div>
      ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Workspace Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter workspace name..."
                        {...field}
                        disabled={isLoading}
                        className="h-11"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.formState.errors.root && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.root.message}
                </p>
              )}

              <Button
                type="submit"
                className="w-full h-11"
                disabled={isLoading}
                size="lg"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>Create Workspace</>
                )}
              </Button>
            </form>
          </Form>
      )}
    </div>
  );
}
