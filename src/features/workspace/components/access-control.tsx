"use client";

import { useRouter } from "nextjs-toploader/app";
import { InviteMemberDialog } from "./invite-member-dialog";
import { MembersList } from "./members-list";
import { InvitationsList } from "./invitations-list";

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

interface AccessControlProps {
  members: Member[];
  invitations: Invitation[];
  currentUserId?: string;
}

export function AccessControl({
  members,
  invitations,
  currentUserId,
}: AccessControlProps) {
  const router = useRouter();

  const handleUpdate = () => {
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <InviteMemberDialog onSuccess={handleUpdate} />
      </div>

      <MembersList
        members={members}
        currentUserId={currentUserId}
        onUpdate={handleUpdate}
      />

      <InvitationsList invitations={invitations} onUpdate={handleUpdate} />
    </div>
  );
}
