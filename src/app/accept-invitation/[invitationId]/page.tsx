import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AcceptInvitationForm } from "@/features/workspace/components/accept-invitation-form";
import { auth } from "@/lib/auth";
import { getHeadersSafely } from "@/lib/cached-auth-fns";
import { redirect } from "next/navigation";
import { REDIRECT_URL_PARAM_NAME } from "@/shared/constants/utils";
import { ErrorLoading } from "@/shared/components";
import { APIError } from "better-auth/api";

interface AcceptInvitationPageProps {
  params: Promise<{
    invitationId: string;
  }>;
}

export default async function AcceptInvitationPage({
  params,
}: AcceptInvitationPageProps) {
  const { invitationId } = await params;

  const headersList = await getHeadersSafely();
  const session = await auth.api.getSession({
    headers: headersList,
  });

  if (!session) {
    redirect(
      `/auth?${REDIRECT_URL_PARAM_NAME}=/accept-invitation/${invitationId}`
    );
  }

  let invitation;
  try {
    invitation = await auth.api.getInvitation({
      query: {
        id: invitationId,
      },
      headers: headersList,
    });
  } catch (error) {
    const errorMessage =
      error instanceof APIError
        ? error.message
        : "There was an error loading this invitation. Please try again.";
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-background">
        <Card className="max-w-md w-full">
          <CardContent className="py-8">
            <ErrorLoading
              title={errorMessage}
              subtitle="Please try again or contact the person who invited you."
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!invitation) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-background">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>Invalid Invitation</CardTitle>
            <CardDescription>
              This invitation link is invalid, has expired, or has been
              cancelled.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Please contact the workspace administrator to request a new
            invitation.
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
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
