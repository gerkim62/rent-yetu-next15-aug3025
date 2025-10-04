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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Loader2, MoreVertical, Shield, Trash2, Info } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { removeMember } from "../actions/remove-member";
import { updateMemberRole } from "../actions/update-member-role";
import {
  roleMetadata,
  type RoleName,
  getRoleBadgeVariant,
  getAutoEnabledRoles,
} from "@/lib/permissions";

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
  const [selectedRoles, setSelectedRoles] = useState<RoleName[]>([]);
  const [viewingRoles, setViewingRoles] = useState<{
    name: string;
    roles: string[];
  } | null>(null);

  const handleRemoveMember = async (memberEmail: string, memberId: string) => {
    if (
      !confirm(
        `Are you sure you want to remove this member from the workspace?`
      )
    ) {
      return;
    }

    setLoadingMemberId(memberId);
    try {
      const result = await removeMember({ memberIdOrEmail: memberEmail });

      if (result?.data?.success) {
        toast.success(result.data.message);
        onUpdate?.();
      } else {
        toast.error(result?.data?.message || "Failed to remove member");
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "An unexpected error occurred"
      );
    } finally {
      setLoadingMemberId(null);
    }
  };

  const handleUpdateRole = async (
    memberId: string,
    memberName: string,
    currentRoles: string[]
  ) => {
    setEditingMember({ id: memberId, name: memberName, currentRoles });
    const validRoles = currentRoles.filter((role): role is RoleName =>
      roleMetadata.some((r) => r.id === role)
    );
    setSelectedRoles(validRoles);
  };

  const handleSaveRoles = async () => {
    if (!editingMember) return;

    setLoadingMemberId(editingMember.id);
    try {
      const result = await updateMemberRole({
        memberId: editingMember.id,
        role: selectedRoles,
      });

      if (result?.data?.success) {
        toast.success(result.data.message);
        setEditingMember(null);
        onUpdate?.();
      } else {
        toast.error(result?.data?.message || "Failed to update roles");
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "An unexpected error occurred"
      );
    } finally {
      setLoadingMemberId(null);
    }
  };

  const toggleRole = (roleId: RoleName) => {
    setSelectedRoles((prev) => {
      if (prev.includes(roleId)) {
        // Remove the role
        return prev.filter((r) => r !== roleId);
      } else {
        // Add the role and remove any roles it will auto-enable
        const autoEnabled = getAutoEnabledRoles(roleId);
        const rolesToRemove = new Set(autoEnabled);
        return [...prev.filter((r) => !rolesToRemove.has(r)), roleId];
      }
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
            {members.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="text-center text-muted-foreground"
                >
                  No members found
                </TableCell>
              </TableRow>
            ) : (
              members.map((member) => {
                const isCurrentUser = member.userId === currentUserId;
                const isLoading = loadingMemberId === member.id;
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
                                className={
                                  roles.length > 1 ? "cursor-pointer" : ""
                                }
                                onClick={
                                  roles.length > 1
                                    ? () =>
                                        setViewingRoles({
                                          name: member.user.name,
                                          roles,
                                        })
                                    : undefined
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
              })
            )}
          </TableBody>
        </Table>
      </CardContent>

      <Dialog
        open={editingMember !== null}
        onOpenChange={(open) => !open && setEditingMember(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Member Roles</DialogTitle>
            <DialogDescription>
              Update the roles for {editingMember?.name}. Select one or more
              roles.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <TooltipProvider>
              <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2">
                {roleMetadata.map((role) => {
                  const isExplicitlySelected = selectedRoles.includes(role.id);

                  // Calculate all roles that are auto-enabled by currently selected roles
                  const autoEnabledRoles = new Set<string>();
                  selectedRoles.forEach((selectedRole) => {
                    const autoEnabled = getAutoEnabledRoles(selectedRole);
                    autoEnabled.forEach((roleId) =>
                      autoEnabledRoles.add(roleId)
                    );
                  });

                  const isAutoEnabled =
                    !isExplicitlySelected && autoEnabledRoles.has(role.id);
                  const isDisabled = isAutoEnabled;
                  const autoEnabled = getAutoEnabledRoles(role.id);

                  return (
                    <div key={role.id} className="flex items-center space-x-3">
                      <Checkbox
                        id={role.id}
                        checked={isExplicitlySelected || isAutoEnabled}
                        disabled={isDisabled}
                        onCheckedChange={() => {
                          if (!isDisabled) {
                            toggleRole(role.id);
                          }
                        }}
                      />
                      <Label
                        htmlFor={role.id}
                        className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1 ${
                          isAutoEnabled ? "text-muted-foreground italic" : ""
                        }`}
                      >
                        {role.label}
                        {isAutoEnabled && (
                          <span className="ml-1.5 text-xs">
                            (included automatically)
                          </span>
                        )}
                      </Label>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-4 w-4 text-muted-foreground cursor-help flex-shrink-0" />
                        </TooltipTrigger>
                        <TooltipContent side="left" className="max-w-xs">
                          <div className="space-y-2">
                            <p className="font-semibold">{role.label}</p>
                            <p className="text-sm">{role.description}</p>
                            {autoEnabled.length > 0 && (
                              <div className="text-sm border-t pt-2 mt-2">
                                <p className="font-medium mb-1">
                                  Also includes these roles:
                                </p>
                                <ul className="list-disc list-inside space-y-0.5">
                                  {autoEnabled.map((autoRoleId) => {
                                    const autoRole = roleMetadata.find(
                                      (r) => r.id === autoRoleId
                                    );
                                    return autoRole ? (
                                      <li key={autoRoleId} className="text-xs">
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
                  );
                })}
              </div>
            </TooltipProvider>
            {selectedRoles.length === 0 && (
              <p className="text-sm text-destructive">
                At least one role must be selected
              </p>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditingMember(null)}
              disabled={loadingMemberId === editingMember?.id}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveRoles}
              disabled={
                selectedRoles.length === 0 ||
                loadingMemberId === editingMember?.id
              }
            >
              {loadingMemberId === editingMember?.id && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View All Roles Dialog */}
      <Dialog
        open={viewingRoles !== null}
        onOpenChange={(open) => !open && setViewingRoles(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Member Roles</DialogTitle>
            <DialogDescription>
              All roles assigned to {viewingRoles?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-4">
            <div className="flex flex-wrap gap-2">
              {viewingRoles?.roles.map((role) => (
                <Badge key={role} variant={getRoleBadgeVariant(role)}>
                  {role}
                </Badge>
              ))}
            </div>
            {viewingRoles?.roles && viewingRoles.roles.length > 0 && (
              <div className="text-sm text-muted-foreground border-t pt-3 mt-3">
                <p className="font-medium mb-2">Role Descriptions:</p>
                <ul className="space-y-2">
                  {viewingRoles.roles.map((role) => {
                    const roleInfo = roleMetadata.find((r) => r.id === role);
                    return roleInfo ? (
                      <li key={role} className="text-xs">
                        <span className="font-medium">{roleInfo.label}:</span>{" "}
                        {roleInfo.description}
                      </li>
                    ) : null;
                  })}
                </ul>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button onClick={() => setViewingRoles(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
