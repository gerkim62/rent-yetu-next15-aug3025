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
import { Loader2, MoreVertical, Shield, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { removeMember } from "../actions/remove-member";
import { updateMemberRole } from "../actions/update-member-role";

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
    newRole: "owner" | "viewer"
  ) => {
    setLoadingMemberId(memberId);
    try {
      const result = await updateMemberRole({ memberId, role: newRole });

      if (result?.data?.success) {
        toast.success(result.data.message);
        onUpdate?.();
      } else {
        toast.error(result?.data?.message || "Failed to update role");
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "An unexpected error occurred"
      );
    } finally {
      setLoadingMemberId(null);
    }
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
                      <Badge
                        variant={
                          member.role === "owner" ? "default" : "secondary"
                        }
                      >
                        {member.role}
                      </Badge>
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
                            {member.role !== "owner" && (
                              <DropdownMenuItem
                                onClick={() =>
                                  handleUpdateRole(member.id, "owner")
                                }
                              >
                                <Shield className="mr-2 h-4 w-4" />
                                Make Owner
                              </DropdownMenuItem>
                            )}
                            {member.role !== "viewer" && (
                              <DropdownMenuItem
                                onClick={() =>
                                  handleUpdateRole(member.id, "viewer")
                                }
                              >
                                <Shield className="mr-2 h-4 w-4" />
                                Make Viewer
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() =>
                                handleRemoveMember(member.user.email, member.id)
                              }
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Remove Member
                            </DropdownMenuItem>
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
    </Card>
  );
}
