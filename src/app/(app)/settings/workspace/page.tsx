import { Separator } from "@/components/ui/separator";
import { authClient } from "@/lib/auth-client";
import { getWorkspaceInvitations } from "@/features/workspace/server/get-workspace-invitations";
import { getWorkspaceMembers } from "@/features/workspace/server/get-workspace-members";
import { WorkspaceSettings } from "@/features/workspace/components/workspace-settings";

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
  role: string;
  status: string;
  expiresAt: Date;
  inviterId: string;
};

export default async function WorkspaceSettingsPage() {
  const [membersResult, invitationsResult, session] = await Promise.all([
    getWorkspaceMembers({}),
    getWorkspaceInvitations({}),
    authClient.getSession(),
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

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Workspace Settings</h3>
        <p className="text-sm text-muted-foreground">
          Manage your workspace members and invitations.
        </p>
      </div>
      <Separator />
      <WorkspaceSettings
        members={members}
        invitations={invitations}
        currentUserId={currentUserId}
      />
    </div>
  );
}
