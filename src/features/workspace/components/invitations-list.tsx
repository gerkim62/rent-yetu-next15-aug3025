"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ActionButton } from "@/components/ui/action-button";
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
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { formatDistanceToNow } from "date-fns";
import { Mail, X, Info } from "lucide-react";
import { InviteMemberDialog } from "./invite-member-dialog";
import { roleMetadata } from "@/lib/permissions";
import { cancelInvitation } from "@/features/workspace/actions/cancel-invitation";
import DetailsViewDialog from "@/shared/components/details-view-dialog";

interface Invitation {
  id: string;
  email: string;
  role: string[] | string | null;
  status: string;
  expiresAt: Date;
  inviterId: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

interface InvitationsListProps {
  invitations: Invitation[];
  onUpdate?: () => void;
}

export function InvitationsList({
  invitations,
  onUpdate,
}: InvitationsListProps) {
  // Filter to only show pending (non-expired) invitations
  const pendingInvitations = invitations.filter(
    (invitation) =>
      invitation.status === "pending" &&
      new Date(invitation.expiresAt) >= new Date()
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pending Invitations</CardTitle>
        <CardDescription>
          Manage invitations that have been sent but not yet accepted.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {pendingInvitations.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Mail className="size-6" />
              </EmptyMedia>
              <EmptyTitle>No pending invitations</EmptyTitle>
              <EmptyDescription>
                Invite people like care takers or your property managers.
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
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Invited By</TableHead>
                <TableHead>Expires</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pendingInvitations.map((invitation) => {
                return (
                  <TableRow key={invitation.id}>
                    <TableCell className="font-medium">
                      {invitation.email}
                    </TableCell>
                    <TableCell>
                      <DetailsViewDialog
                        title="Assigned Roles"
                        description={`This invitation includes the following roles: ${(Array.isArray(invitation.role) ? invitation.role : (invitation.role ? invitation.role.split(',') : [])).map((roleId) => {
                          const roleMeta = roleMetadata.find(r => r.id === roleId.trim());
                          return roleMeta ? roleMeta.label : roleId.trim();
                        }).join(', ')}`}
                      >
                        <Button variant="link" className="gap-1 p-0 h-auto no-underline">
                          {(Array.isArray(invitation.role) ? invitation.role : (invitation.role ? invitation.role.split(',') : [])).length} role{(Array.isArray(invitation.role) ? invitation.role : (invitation.role ? invitation.role.split(',') : [])).length !== 1 ? 's' : ''} <Info className="w-3 h-3" />
                        </Button>
                      </DetailsViewDialog>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">pending</Badge>
                    </TableCell>
                    <TableCell>{invitation.user.name} ({invitation.user.email})</TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {formatDistanceToNow(new Date(invitation.expiresAt), {
                        addSuffix: true,
                      })}
                    </TableCell>
                    <TableCell className="text-right">
                      <ActionButton
                        action={cancelInvitation.bind(null, { invitationId: invitation.id })}
                        requireAreYouSure
                        areYouSureDescription="This will cancel the invitation and the person will not be able to accept it."
                        yesText="Cancel Invitation"
                        cancelText="Keep Invitation"
                        variant="ghost"
                        size="sm"
                        onClick={onUpdate}
                      >
                        <X className="h-4 w-4" />
                      </ActionButton>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
