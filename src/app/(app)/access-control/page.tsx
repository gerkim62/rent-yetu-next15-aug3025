
import { Separator } from "@/components/ui/separator";
import { authClient } from "@/lib/auth-client";
import { getWorkspaceInvitations } from "@/features/workspace/server/get-workspace-invitations";
import { getWorkspaceMembers } from "@/features/workspace/server/get-workspace-members";
import { AccessControl } from "@/features/workspace/components/access-control";
import { Button } from "@/components/ui/button";
import { ArrowLeftRight } from "lucide-react";
import Link from "next/link";
import { getWorkspaces } from "@/features/workspace/server/get-workspaces";

export const dynamic = "force-dynamic";

type Member = {
  id: string;
  userId: string;
  role: string;
  createdAt: Date;
  user: {
    id: string;
    name: string;
    email: string;
  };
};

type Invitation = {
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
};

export default async function AccessControlPage() {
  const [membersResult, invitationsResult, session, workspacesData] =
    await Promise.all([
      getWorkspaceMembers({}),
      getWorkspaceInvitations({}),
      authClient.getSession(),
      getWorkspaces(),
    ]);

  const members: Member[] = Array.isArray(membersResult?.data?.payload)
    ? [...membersResult.data.payload]
    : [];
  const invitations: Invitation[] = Array.isArray(
    invitationsResult?.data?.payload
  )
    ? [...invitationsResult.data.payload]
    : [];
  const currentUserId = session?.data?.user?.id;
  const hasMultipleOrganizations =
    (workspacesData?.organizations?.length || 0) > 1;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium">Access control</h3>
          <p className="hidden md:block text-sm text-muted-foreground">
            Manage team members and workspace preferences
          </p>
        </div>
        {hasMultipleOrganizations && (
          <Button asChild variant="outline">
            <Link href="/switch-workspace">
              <ArrowLeftRight className="mr-2 h-4 w-4" />
              Switch Workspace
            </Link>
          </Button>
        )}
      </div>
      <Separator />
      <AccessControl
        members={members}
        invitations={invitations}
        currentUserId={currentUserId}
      />
    </div>
  );
}
