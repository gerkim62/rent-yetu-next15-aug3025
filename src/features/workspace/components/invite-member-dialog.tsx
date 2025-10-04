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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, UserPlus } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { inviteMember } from "../actions/invite-member";
import { inviteMemberSchema, type InviteMemberInput } from "../schemas";
import { roleMetadata, ROLE_NAMES, getAutoEnabledRoles } from "@/lib/permissions";

interface InviteMemberDialogProps {
  onSuccess?: () => void;
}

export function InviteMemberDialog({ onSuccess }: InviteMemberDialogProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<InviteMemberInput>({
    resolver: zodResolver(inviteMemberSchema),
    defaultValues: {
      email: "",
      role: [ROLE_NAMES[14]], // Default to full-viewer role (read-only access)
    },
  });

  const onSubmit = async (values: InviteMemberInput) => {
    setIsLoading(true);
    try {
      const result = await inviteMember(values);

      if (result?.data?.success) {
        toast.success(result.data.message);
        form.reset();
        setOpen(false);
        onSuccess?.();
      } else {
        toast.error(result?.data?.message || "Failed to send invitation");
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "An unexpected error occurred"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <UserPlus className="h-4 w-4 mr-2" />
          Invite Member
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Invite Member</DialogTitle>
          <DialogDescription>
            Send an invitation to add a new member to your workspace.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="colleague@example.com"
                      type="email"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    The email address of the person you want to invite.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => {
                const currentValue = Array.isArray(field.value)
                  ? field.value
                  : [field.value];

                // Calculate all roles that are auto-enabled by currently selected roles
                const autoEnabledRoles = new Set<string>();
                currentValue.forEach((selectedRole) => {
                  const autoEnabled = getAutoEnabledRoles(selectedRole);
                  autoEnabled.forEach((roleId) => autoEnabledRoles.add(roleId));
                });

                return (
                  <FormItem>
                    <FormLabel>Roles</FormLabel>
                    <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
                      {roleMetadata.map((role) => {
                        const isExplicitlySelected = currentValue.includes(role.id);
                        const isAutoEnabled = !isExplicitlySelected && autoEnabledRoles.has(role.id);
                        const isDisabled = isAutoEnabled;

                        return (
                          <FormItem
                            key={role.id}
                            className="flex flex-row items-start space-x-3 space-y-0"
                          >
                            <FormControl>
                              <Checkbox
                                checked={isExplicitlySelected || isAutoEnabled}
                                disabled={isDisabled}
                                onCheckedChange={(checked) => {
                                  if (isDisabled) return;
                                  const newValue = checked
                                    ? [...currentValue, role.id]
                                    : currentValue.filter((r) => r !== role.id);
                                  field.onChange(newValue);
                                }}
                              />
                            </FormControl>
                            <div className="flex-1">
                              <FormLabel 
                                className={`font-normal cursor-pointer ${
                                  isAutoEnabled ? "text-muted-foreground italic" : ""
                                }`}
                              >
                                {role.label}
                                {isAutoEnabled && (
                                  <span className="ml-1.5 text-xs">
                                    (auto-enabled)
                                  </span>
                                )}
                              </FormLabel>
                            </div>
                          </FormItem>
                        );
                      })}
                    </div>
                    <FormDescription>
                      Select one or more roles. Some roles automatically enable others.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                );
              }}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Send Invitation
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
