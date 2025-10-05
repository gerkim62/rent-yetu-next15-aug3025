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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ROLE_NAMES, getAutoEnabledRoles, roleMetadata } from "@/lib/permissions";
import { zodResolver } from "@hookform/resolvers/zod";
import { Info, Loader2, UserPlus } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { inviteMember } from "../actions/invite-member";
import { inviteMemberSchema, type InviteMemberInput } from "../schemas";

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
                    autoEnabled.forEach((roleId) =>
                      autoEnabledRoles.add(roleId)
                    );
                  });

                  return (
                    <FormItem>
                      <FormLabel>Roles</FormLabel>
                      <TooltipProvider>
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
                                    disabled={isDisabled}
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
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Info className="h-4 w-4 text-muted-foreground cursor-help flex-shrink-0" />
                                    </TooltipTrigger>
                                    <TooltipContent
                                      side="left"
                                      className="max-w-xs"
                                    >
                                      <div className="space-y-2">
                                        <p className="font-semibold">
                                          {role.label}
                                        </p>
                                        <p className="text-sm">
                                          {role.description}
                                        </p>
                                        {autoEnabled.length > 0 && (
                                          <div className="text-sm border-t pt-2 mt-2">
                                            <p className="font-medium mb-1">
                                              Also includes these roles:
                                            </p>
                                            <ul className="list-disc list-inside space-y-0.5">
                                              {autoEnabled.map((autoRoleId) => {
                                                const autoRole =
                                                  roleMetadata.find(
                                                    (r) => r.id === autoRoleId
                                                  );
                                                return autoRole ? (
                                                  <li
                                                    key={autoRoleId}
                                                    className="text-xs"
                                                  >
                                                    {autoRole.label}
                                                  </li>
                                                ) : null;
                                              })}
                                            </ul>
                                          </div>
                                        )}
                                      </div>
                                    </TooltipContent>
                                  </Tooltip>
                                </div>
                              </FormItem>
                            );
                          })}
                        </div>
                      </TooltipProvider>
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
            <Button type="button" variant="outline" disabled={isLoading}>
              Cancel
            </Button>
          </CredenzaClose>
          <Button
            type="submit"
            disabled={isLoading}
            onClick={form.handleSubmit(onSubmit)}
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Send Invitation
          </Button>
        </CredenzaFooter>
      </CredenzaContent>
    </Credenza>
  );
}