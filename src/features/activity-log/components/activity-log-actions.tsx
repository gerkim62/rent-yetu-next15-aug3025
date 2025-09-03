"use client";

import { Button } from "@/components/ui/button";
import { RefreshCcw } from "lucide-react";

import { useRouter } from "nextjs-toploader/app";
import { toast } from "sonner";

export function RefreshButton() {
  const router = useRouter();

  const handleRefresh = () => {
    router.refresh();
    toast.success("Activity log refreshed");
  };

  return (
    <Button onClick={handleRefresh} variant="outline" size="sm">
      <RefreshCcw className="h-4 w-4 mr-2" />
      Refresh
    </Button>
  );
}

export function useActivityLogActions() {
  const handleRevokeAccess = () => {
    // Placeholder function - not implemented yet
    toast.info("Revoke access functionality will be implemented soon");
  };

  return {
    handleRevokeAccess,
  };
}
