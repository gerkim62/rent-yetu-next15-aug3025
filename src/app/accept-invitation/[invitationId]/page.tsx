import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AcceptInvitationForm } from "@/features/workspace/components/accept-invitation-form";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { REDIRECT_URL_PARAM_NAME } from "@/shared/constants/utils";

interface AcceptInvitationPageProps {
  params: Promise<{
    invitationId: string;
  }>;
}

export default async function AcceptInvitationPage({
  params,
}: AcceptInvitationPageProps) {
  const { invitationId } = await params;

  const headersList = await headers();
  const session = await auth.api.getSession({
    headers: headersList,
  });

  if (!session) {
    redirect(
      `/auth?${REDIRECT_URL_PARAM_NAME}=/accept-invitation/${invitationId}`
    );
  }

  const invitation = await auth.api.getInvitation({
    query: {
      id: invitationId,
    },
    headers: headersList,
  });

  if (!invitation) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>Invalid Invitation</CardTitle>
            <CardDescription>
              This invitation link is invalid or has expired.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <CardHeader>
          <CardTitle>You&apos;ve been invited!</CardTitle>
          <CardDescription>
            {invitation.inviterEmail} has invited you to join{" "}
            {invitation.organizationName}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AcceptInvitationForm invitationId={invitationId} />
        </CardContent>
      </Card>
    </div>
  );
}
