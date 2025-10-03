"use client";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

interface AcceptInvitationFormProps {
  invitationId: string;
}

export function AcceptInvitationForm({
  invitationId,
}: AcceptInvitationFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleAccept = async () => {
    setIsLoading(true);
    try {
      const { error } = await authClient.organization.acceptInvitation({
        invitationId,
      });

      if (error) {
        toast.error(error.message || "Failed to accept invitation");
      } else {
        toast.success("Invitation accepted! Welcome to the workspace.");
        router.push("/");
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "An unexpected error occurred"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleReject = () => {
    router.push("/");
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        By accepting this invitation, you&apos;ll be able to collaborate with
        this workspace.
      </p>
      <div className="flex gap-3">
        <Button onClick={handleAccept} disabled={isLoading} className="flex-1">
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Accept Invitation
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
