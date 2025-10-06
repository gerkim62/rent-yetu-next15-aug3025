"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { authClient } from "@/lib/auth-client";
import { Building2, Check } from "lucide-react";
import { useRouter } from "nextjs-toploader/app";
import { useCallback, useState, useTransition } from "react";
import { toast } from "sonner";
import { RenameWorkspaceDialog } from "./rename-workspace-dialog";

interface WorkspaceSwitcherListProps {
  organizations: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
  activeOrganizationId: string | null;
}

export function WorkspaceSwitcherList({
  organizations,
  activeOrganizationId,
}: WorkspaceSwitcherListProps) {
  const router = useRouter();
  const [switchingId, setSwitchingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleRefresh = useCallback(() => {
    startTransition(() => {
      router.refresh();
    });
  }, [router]);

  const handleSwitchOrg = useCallback(
    async (id: string) => {
      if (!id || id === activeOrganizationId) return;

      setSwitchingId(id);
      try {
        const result = await authClient.organization.setActive({
          organizationId: id,
        });

        if (result.error) {
          toast.error(result.error.message || "Could not switch workspace");
        } else {
          toast.success("Workspace switched");
          handleRefresh();
        }
      } finally {
        setSwitchingId(null);
      }
    },
    [activeOrganizationId, handleRefresh]
  );

  return (
    <div className="grid gap-4">
      {organizations.map((org) => {
        const isActive = org.id === activeOrganizationId;
        const isSwitching = switchingId === org.id;

        return (
          <Card key={org.id} className={isActive ? "border-primary" : ""}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Building2 className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold leading-none">{org.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      @{org.slug}
                    </p>
                  </div>
                </div>
                {isActive && (
                  <div className="flex items-center gap-1 text-sm text-primary">
                    <Check className="h-4 w-4" />
                    <span className="font-medium">Active</span>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {isActive ? (
                <RenameWorkspaceDialog
                  organizationId={org.id}
                  currentName={org.name}
                  onSuccess={handleRefresh}
                />
              ) : (
                <Button
                  onClick={() => handleSwitchOrg(org.id)}
                  disabled={isSwitching || isPending}
                  className="w-full"
                  variant="outline"
                >
                  {isSwitching ? "Switching..." : "Switch to this workspace"}
                </Button>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
