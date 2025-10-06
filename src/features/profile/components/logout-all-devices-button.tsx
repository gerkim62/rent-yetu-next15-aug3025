"use client";

import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { useAction } from "next-safe-action/hooks";
import { logoutAllDevices } from "@/features/profile/actions/logout-all-devices";
import { toast } from "sonner";
import { useRouter } from "nextjs-toploader/app";
import { useTransition } from "react";

interface LogoutAllDevicesButtonProps {
  currentSessionId: string;
  otherSessionsCount: number;
}

export function LogoutAllDevicesButton({
  currentSessionId,
  otherSessionsCount,
}: LogoutAllDevicesButtonProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const { execute: executeLogoutAll, isPending: isLoggingOut } = useAction(
    logoutAllDevices,
    {
      onSuccess: ({ data }) => {
        if (data?.success) {
          toast.success(data.message);
          startTransition(() => {
            router.refresh();
          });
        } else {
          toast.error(data?.message || "Failed to logout from all devices");
        }
      },
      onError: ({ error }) => {
        toast.error(error.serverError || "An unexpected error occurred");
      },
    }
  );

  const handleLogoutAllDevices = () => {
    executeLogoutAll({ currentSessionId });
  };

  return (
    <Button
      variant="destructive"
      size="sm"
      onClick={handleLogoutAllDevices}
      disabled={isLoggingOut}
    >
      <LogOut className="size-4 mr-2" />
      {isLoggingOut
        ? "Logging out..."
        : isPending
        ? "Refreshing..."
        : `Logout ${otherSessionsCount} Other ${
            otherSessionsCount === 1 ? "Device" : "Devices"
          }`}
    </Button>
  );
}
