"use client";

import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { useAction } from "next-safe-action/hooks";
import { revokeSession } from "@/features/profile/actions/revoke-session";
import { toast } from "sonner";
import { useTransition } from "react";
import { useRouter } from "nextjs-toploader/app";

interface RevokeSessionButtonProps {
  session: { id: string; token: string };
  disabled?: boolean;
}

export function RevokeSessionButton({
  session: { id: sessionId, token: sessionToken },
  disabled = false,
}: RevokeSessionButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const { execute: executeRevoke, isPending: isRevoking } = useAction(
    revokeSession,
    {
      onSuccess: ({ data }) => {
        if (data?.success) {
          toast.success(data.message);
          startTransition(() => {
            router.refresh();
          });
        } else {
          toast.error(data?.message || "Failed to revoke session");
        }
      },
      onError: ({ error }) => {
        toast.error(error.serverError || "An unexpected error occurred");
      },
    }
  );

  const handleRevoke = () => {
    executeRevoke({ sessionId, sessionToken });
  };

  const isLoading = isRevoking || isPending;

  return (
    <Button
      variant="outline"
      className="border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive"
      size="sm"
      onClick={handleRevoke}
      disabled={disabled || isLoading}
    >
      <LogOut className="size-4 mr-2" />
      {isLoading ? "Revoking..." : "Revoke"}
    </Button>
  );
}
