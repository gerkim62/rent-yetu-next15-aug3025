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
import { Checkbox } from "@/components/ui/checkbox";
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
import {
  getAutoEnabledRoles,
  ROLE_NAMES,
  roleMetadata,
} from "@/lib/permissions";
import { RolePopover } from "@/shared/components";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { inviteMember } from "../actions/invite-member";
import { inviteMemberSchema, type InviteMemberInput } from "../schemas";
import { useAction } from "next-safe-action/hooks";

interface InviteMemberDialogProps {
  onSuccess?: () => void;
}

export function InviteMemberDialog({ onSuccess }: InviteMemberDialogProps) {
  const [open, setOpen] = useState(false);
  const form = useForm<InviteMemberInput>({
    resolver: zodResolver(inviteMemberSchema),
    defaultValues: {
      email: "",
      role: [ROLE_NAMES[14]], // Default to full-viewer role (read-only access)
    },
  });

  const { execute, isExecuting } = useAction(inviteMember, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success(data.message);
        form.reset();
        setOpen(false);
        onSuccess?.();
      } else {
        toast.error(data?.message || "Failed to send invitation");
      }
    },
    onError: ({ error }) =>
      toast.error(error.serverError || "An unexpected error occurred"),
  });

  return (
    <Credenza open={open} onOpenChange={setOpen}>
      <CredenzaTrigger asChild>
        <Button>
          <UserPlus className="h-4 w-4 mr-2" />
          Invite Member
        </Button>
      </CredenzaTrigger>
      <CredenzaContent>
        <CredenzaHeader>
          <CredenzaTitle>Invite Member</CredenzaTitle>
          <CredenzaDescription>
            Send an invitation to add a new member to your workspace.
          </CredenzaDescription>
        </CredenzaHeader>
        <CredenzaBody scrollAreaClassName="">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(execute)} className="space-y-4">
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
                        disabled={isExecuting}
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
                    autoEnabled.forEach((roleId) =>
                      autoEnabledRoles.add(roleId)
                    );
                  });

                  return (
                    <FormItem>
                      <FormLabel>Roles</FormLabel>
                      <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2">
                        {roleMetadata.map((role) => {
                          const isExplicitlySelected = currentValue.includes(
                            role.id
                          );
                          const isAutoEnabled =
                            !isExplicitlySelected &&
                            autoEnabledRoles.has(role.id);
                          const isDisabled = isAutoEnabled;
                          const autoEnabled = getAutoEnabledRoles(role.id);

                          return (
                            <FormItem
                              key={role.id}
                              className="flex flex-row items-start space-x-3 space-y-0"
                            >
                              <FormControl>
                                <Checkbox
                                  checked={
                                    isExplicitlySelected || isAutoEnabled
                                  }
                                  disabled={isDisabled || isExecuting}
                                  onCheckedChange={(checked) => {
                                    if (isDisabled) return;

                                    let newValue: string[];
                                    if (checked) {
                                      // Add the role and remove any roles it will auto-enable
                                      const rolesToRemove = new Set(
                                        autoEnabled
                                      );
                                      newValue = [
                                        ...currentValue.filter(
                                          (r) => !rolesToRemove.has(r)
                                        ),
                                        role.id,
                                      ];
                                    } else {
                                      // Remove the role
                                      newValue = currentValue.filter(
                                        (r) => r !== role.id
                                      );
                                    }
                                    field.onChange(newValue);
                                  }}
                                />
                              </FormControl>
                              <div className="flex-1 flex items-start gap-2">
                                <FormLabel
                                  className={`font-normal cursor-pointer flex-1 ${
                                    isAutoEnabled
                                      ? "text-muted-foreground italic"
                                      : ""
                                  }`}
                                >
                                  {role.label}
                                  {isAutoEnabled && (
                                    <span className="ml-1.5 text-xs">
                                      (included)
                                    </span>
                                  )}
                                </FormLabel>
                                <RolePopover roleId={role.id} />
                              </div>
                            </FormItem>
                          );
                        })}
                      </div>
                      <FormDescription>
                        Select one or more roles. Some roles automatically
                        enable others.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  );
                }}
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
              Send Invitation
            </LoadingSwap>
          </Button>
        </CredenzaFooter>
      </CredenzaContent>
    </Credenza>
  );
}