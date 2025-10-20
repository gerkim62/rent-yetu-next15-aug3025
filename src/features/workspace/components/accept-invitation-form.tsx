"use client";

import { Button } from "@/components/ui/button";
import { LoadingSwap } from "@/components/ui/loading-swap";
import { useRouter } from "nextjs-toploader/app";
import { useState } from "react";
import { toast } from "sonner";
import { acceptInvitation } from "../actions/accept-invitation";
import { useAction } from "next-safe-action/hooks";

interface AcceptInvitationFormProps {
  invitationId: string;
}

export function AcceptInvitationForm({
  invitationId,
}: AcceptInvitationFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const { execute } = useAction(acceptInvitation, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success("Invitation accepted! Welcome to the workspace.", {
          description: "You now have access to workspace resources.",
        });
        router.push("/home");
      } else {
        toast.error(data?.message || "Failed to accept invitation", {
          description: "Please contact the workspace admin for assistance.",
        });
      }
    },
    onError: ({ error }) =>
      toast.error("Unable to accept invitation", {
        description: error.serverError || "An unexpected error occurred",
      }),
  });

  const handleAccept = async () => {
    setIsLoading(true);
    try {
      execute({ invitationId });
    } catch (error) {
      // This shouldn't happen since useAction handles errors
      console.error("Unexpected error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReject = () => {
    router.push("/home");
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        By accepting this invitation, you&apos;ll be able to collaborate with
        this workspace.
      </p>
      <div className="flex gap-3">
        <Button onClick={handleAccept} disabled={isLoading} className="flex-1">
          <LoadingSwap isLoading={isLoading}>
            Accept Invitation
          </LoadingSwap>
        </Button>
        <Button
          variant="outline"
          onClick={handleReject}
          disabled={isLoading}
          className="flex-1"
        >
          Decline
        </Button>
      </div>
    </div>
  );
}
