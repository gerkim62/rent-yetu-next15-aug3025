// MembersList.tsx
"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Loader2, MoreVertical, Shield, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { removeMember } from "../actions/remove-member";
import { updateMemberRole } from "../actions/update-member-role";
import { type RoleName, getRoleBadgeVariant } from "@/lib/permissions";
import { EditMemberRolesModal } from "./edit-member-roles-modal";
import { InviteMemberDialog } from "./invite-member-dialog";
import { ViewMemberRolesModal } from "./view-member-roles-modal";
import { useAction } from "next-safe-action/hooks";

interface Member {
  id: string;
  userId: string;
  role: string;
  createdAt: Date;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

interface MembersListProps {
  members: Member[];
  currentUserId?: string;
  onUpdate?: () => void;
}

export function MembersList({
  members,
  currentUserId,
  onUpdate,
}: MembersListProps) {
  const [loadingMemberId, setLoadingMemberId] = useState<string | null>(null);
  const [editingMember, setEditingMember] = useState<{
    id: string;
    name: string;
    currentRoles: string[];
  } | null>(null);
  const [viewingRoles, setViewingRoles] = useState<{
    name: string;
    roles: string[];
  } | null>(null);

  const { execute: executeRemoveMember, isPending: isRemoving } = useAction(removeMember, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success(data.message);
        onUpdate?.();
      } else {
        toast.error(data?.message || "Failed to remove member");
      }
      setLoadingMemberId(null);
    },
    onError: ({ error }) => {
      toast.error(error.serverError || "An unexpected error occurred");
      setLoadingMemberId(null);
    },
  });

  const { execute: executeUpdateRole, isPending: isUpdatingRole } = useAction(updateMemberRole, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success(data.message);
        setEditingMember(null);
        onUpdate?.();
      } else {
        toast.error(data?.message || "Failed to update roles");
      }
      setLoadingMemberId(null);
    },
    onError: ({ error }) => {
      toast.error(error.serverError || "An unexpected error occurred");
      setLoadingMemberId(null);
    },
  });

  const handleRemoveMember = async (memberEmail: string, memberId: string) => {
    if (
      !confirm(
        `Are you sure you want to remove this member from the workspace?`
      )
    ) {
      return;
    }

    setLoadingMemberId(memberId);
    executeRemoveMember({ memberIdOrEmail: memberEmail });
  };

  const handleUpdateRole = async (
    memberId: string,
    memberName: string,
    currentRoles: string[]
  ) => {
    setEditingMember({ id: memberId, name: memberName, currentRoles });
  };

  const handleSaveRoles = async (selectedRoles: RoleName[]) => {
    if (!editingMember) return;

    setLoadingMemberId(editingMember.id);
    executeUpdateRole({
      memberId: editingMember.id,
      role: selectedRoles,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Workspace Members</CardTitle>
        <CardDescription>
          Manage the members who have access to your workspace.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {members.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Users className="size-6" />
              </EmptyMedia>
              <EmptyTitle>No workspace members</EmptyTitle>
              <EmptyDescription>
                Workspace members can access and manage your properties,
                tenants, and rental data. Invite trusted team members to
                collaborate effectively.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <InviteMemberDialog onSuccess={onUpdate} />
            </EmptyContent>
          </Empty>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((member) => {
                const isCurrentUser = member.userId === currentUserId;
                const isLoading = (isRemoving || isUpdatingRole) && loadingMemberId === member.id;
                const isSuperAdmin = member.role
                  .split(",")
                  .map((r) => r.trim())
                  .includes("super-admin");
                const cannotRemove = isCurrentUser && isSuperAdmin;

                return (
                  <TableRow key={member.id}>
                    <TableCell className="font-medium">
                      {member.user.name}
                      {isCurrentUser && (
                        <Badge variant="secondary" className="ml-2">
                          You
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>{member.user.email}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1 items-center">
                        {(() => {
                          const roles = member.role
                            .split(",")
                            .map((r) => r.trim())
                            .filter((r) => r.length > 0);

                          if (roles.length === 0) {
                            return (
                              <span className="text-sm text-muted-foreground">
                                No roles assigned
                              </span>
                            );
                          }

                          const firstRole = roles[0];
                          if (!firstRole) return null;

                          const remainingCount = roles.length - 1;

                          return (
                            <>
                              <Badge
                                variant={getRoleBadgeVariant(firstRole)}
                                className="cursor-pointer"
                                onClick={() =>
                                  setViewingRoles({
                                    name: member.user.name,
                                    roles,
                                  })
                                }
                              >
                                {firstRole}
                              </Badge>
                              {remainingCount > 0 && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 px-2 text-xs text-muted-foreground hover:text-foreground"
                                  onClick={() =>
                                    setViewingRoles({
                                      name: member.user.name,
                                      roles,
                                    })
                                  }
                                >
                                  +{remainingCount} more
                                </Button>
                              )}
                            </>
                          );
                        })()}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      {isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin ml-auto" />
                      ) : (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={isCurrentUser}
                            >
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() =>
                                handleUpdateRole(
                                  member.id,
                                  member.user.name,
                                  member.role.split(",").map((r) => r.trim())
                                )
                              }
                            >
                              <Shield className="mr-2 h-4 w-4" />
                              Edit Roles
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <div>
                                    <DropdownMenuItem
                                      className="text-destructive"
                                      disabled={cannotRemove}
                                      onClick={() =>
                                        handleRemoveMember(
                                          member.user.email,
                                          member.id
                                        )
                                      }
                                    >
                                      <Trash2 className="mr-2 h-4 w-4" />
                                      Remove Member
                                    </DropdownMenuItem>
                                  </div>
                                </TooltipTrigger>
                                {cannotRemove && (
                                  <TooltipContent>
                                    Super-admin cannot remove themselves
                                  </TooltipContent>
                                )}
                              </Tooltip>
                            </TooltipProvider>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>

      <EditMemberRolesModal
        member={editingMember}
        onClose={() => setEditingMember(null)}
        onSave={handleSaveRoles}
        isLoading={isUpdatingRole && loadingMemberId === editingMember?.id}
      />

      <ViewMemberRolesModal
        member={viewingRoles}
        onClose={() => setViewingRoles(null)}
      />
    </Card>
  );
}
