"use client";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { Loader2 } from "lucide-react";
import { useRouter } from "nextjs-toploader/app";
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
        // Parse and display user-friendly error messages
        let errorMessage = "Failed to accept invitation";
        
        if (error.message) {
          // Handle common error scenarios
          if (error.message.includes("already a member")) {
            errorMessage = "You are already a member of this workspace";
          } else if (error.message.includes("expired")) {
            errorMessage = "This invitation has expired. Please request a new one";
          } else if (error.message.includes("invalid")) {
            errorMessage = "This invitation is invalid or has been revoked";
          } else if (error.message.includes("not found")) {
            errorMessage = "Invitation not found. It may have been cancelled";
          } else {
            errorMessage = error.message;
          }
        }
        
        toast.error(errorMessage, {
          description: "Please contact the workspace admin for assistance.",
        });
      } else {
        toast.success("Invitation accepted! Welcome to the workspace.", {
          description: "You now have access to workspace resources.",
        });
        router.push("/");
      }
    } catch (error) {
      // Handle unexpected errors gracefully
      const errorMessage = error instanceof Error 
        ? error.message 
        : "An unexpected error occurred";
      
      toast.error("Unable to accept invitation", {
        description: errorMessage,
      });
      
      console.error("Error accepting invitation:", error);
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
