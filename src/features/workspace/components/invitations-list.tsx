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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDistanceToNow } from "date-fns";
import { Loader2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { cancelInvitation } from "../actions/cancel-invitation";

interface Invitation {
  id: string;
  email: string;
  role: string;
  status: string;
  expiresAt: Date;
  inviterId: string;
}

interface InvitationsListProps {
  invitations: Invitation[];
  onUpdate?: () => void;
}

export function InvitationsList({
  invitations,
  onUpdate,
}: InvitationsListProps) {
  const [loadingInvitationId, setLoadingInvitationId] = useState<string | null>(
    null
  );

  const handleCancelInvitation = async (invitationId: string) => {
    if (!confirm("Are you sure you want to cancel this invitation?")) {
      return;
    }

    setLoadingInvitationId(invitationId);
    try {
      const result = await cancelInvitation({ invitationId });

      if (result?.data?.success) {
        toast.success(result.data.message);
        onUpdate?.();
      } else {
        toast.error(result?.data?.message || "Failed to cancel invitation");
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "An unexpected error occurred"
      );
    } finally {
      setLoadingInvitationId(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pending Invitations</CardTitle>
        <CardDescription>
          Manage invitations that have been sent but not yet accepted.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Invited By</TableHead>
              <TableHead>Expires</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invitations.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center text-muted-foreground"
                >
                  No pending invitations
                </TableCell>
              </TableRow>
            ) : (
              invitations.map((invitation) => {
                const isLoading = loadingInvitationId === invitation.id;
                const isExpired = new Date(invitation.expiresAt) < new Date();

                return (
                  <TableRow key={invitation.id}>
                    <TableCell className="font-medium">
                      {invitation.email}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          invitation.role === "owner" ? "default" : "secondary"
                        }
                      >
                        {invitation.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          isExpired
                            ? "destructive"
                            : invitation.status === "pending"
                            ? "secondary"
                            : "default"
                        }
                      >
                        {isExpired ? "Expired" : invitation.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{invitation.inviterId}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {formatDistanceToNow(new Date(invitation.expiresAt), {
                        addSuffix: true,
                      })}
                    </TableCell>
                    <TableCell className="text-right">
                      {isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin ml-auto" />
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCancelInvitation(invitation.id)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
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
