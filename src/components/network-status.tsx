"use client";

import useOnlineStatus from "@/hooks/use-online-status";
import { useIsClient } from "@uidotdev/usehooks";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { WifiOff, Loader } from "lucide-react";

export default function NetworkStatus() {
  const isClient = useIsClient();
  const { checkNow, isChecking, isOnline, status } = useOnlineStatus();

  if (!isClient || isOnline) return null;

  const isOffline = status === "offline";

  return (
    <div className="fixed top-0 container z-50">
      <Alert
        variant={isOffline ? "destructive" : "default"}
        className="block w-full rounded-none border-0 px-4 py-2"
      >
        <div className="flex w-full items-center gap-2">
          {isOffline ? (
            <WifiOff className="h-4 w-4 flex-shrink-0" />
          ) : (
            <Loader className="h-4 w-4 flex-shrink-0 animate-spin" />
          )}

          <div className="flex min-w-0 flex-1 items-center justify-between">
            <span className="truncate text-sm font-medium">
              {isOffline ? "You're offline" : "Checking connection"}
            </span>

            <span className="ml-2 hidden text-xs text-muted-foreground sm:inline">
              {isOffline ? "Check your connection" : "Verifying status..."}
            </span>

            {isOffline && (
              <Button
                variant="outline"
                size="sm"
                onClick={checkNow}
                disabled={isChecking}
                className="ml-2 flex-shrink-0 h-6 px-2 text-xs"
              >
                {isChecking ? (
                  <>
                    <Loader className="mr-1 h-3 w-3 animate-spin" />
                    Retrying...
                  </>
                ) : (
                  "Retry"
                )}
              </Button>
            )}
          </div>
        </div>
      </Alert>
    </div>
  );
}
