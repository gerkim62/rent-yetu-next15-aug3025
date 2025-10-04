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
import { Badge } from "@/components/ui/badge";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, UserPlus, ChevronRight } from "lucide-react";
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

                return (
                  <FormItem>
                    <FormLabel>Roles</FormLabel>
                    <div className="space-y-2">
                      {roleMetadata.map((role) => {
                        const autoEnabled = getAutoEnabledRoles(role.id);
                        const hasAutoEnabled = autoEnabled.length > 0;
                        
                        return (
                          <div key={role.id}>
                            <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                              <FormControl>
                                <Checkbox
                                  checked={currentValue.includes(role.id)}
                                  onCheckedChange={(checked) => {
                                    const newValue = checked
                                      ? [...currentValue, role.id]
                                      : currentValue.filter((r) => r !== role.id);
                                    field.onChange(newValue);
                                  }}
                                />
                              </FormControl>
                              <div className="flex-1">
                                <FormLabel className="font-normal cursor-pointer">
                                  {role.label}
                                </FormLabel>
                                {hasAutoEnabled && (
                                  <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                                    <ChevronRight className="h-3 w-3" />
                                    <span>Also enables:</span>
                                    <div className="flex flex-wrap gap-1">
                                      {autoEnabled.map((autoRoleId) => {
                                        const autoRole = roleMetadata.find((r) => r.id === autoRoleId);
                                        return autoRole ? (
                                          <Badge key={autoRoleId} variant="secondary" className="text-xs px-1.5 py-0">
                                            {autoRole.label}
                                          </Badge>
                                        ) : null;
                                      })}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </FormItem>
                          </div>
                        );
                      })}
                    </div>
                    <FormDescription>
                      Select one or more roles. Multiple roles determine what
                      actions this member can perform.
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
