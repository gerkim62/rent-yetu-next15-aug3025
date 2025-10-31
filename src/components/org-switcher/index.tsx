"use client";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
} from "@/components/ui/alert-dialog";
import { authClient } from "@/lib/auth-client";
import { useIsClient } from "@uidotdev/usehooks";
import { useEffect, useMemo, useState, useCallback } from "react";
import { toast } from "sonner";
import { LoadingHeader } from "./loading-header";
import { ErrorHeader } from "./error-header";
import { ListHeader } from "./list-header";
import { EmptyHeader } from "./empty-header";
import { ErrorBody } from "./error-body";
import { ListBody } from "./list-body";
import { EmptyBody } from "./empty-body";
import { useRouter } from "nextjs-toploader/app";
import { useHideDialogOnNavigateAway } from "@/hooks/use-hide-dialog-on-navigate-away";

export function OrgSwitcherModal() {
  const {
    data: selectedStore,
    isPending: isActiveLoading,
    error: activeError,
    refetch: refetchActive,
  } = authClient.useActiveOrganization();

  const {
    data: organizations,
    isPending: isListLoading,
    error: listError,
    refetch: refetchList,
  } = authClient.useListOrganizations();

  const [savingStoreId, setSavingStoreId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const isClient = useIsClient();

  const router = useRouter();

  useHideDialogOnNavigateAway(setOpen);

  const hasError = Boolean(activeError || listError);
  const isLoading = isActiveLoading || isListLoading || !!savingStoreId;

  const errorMessage = useMemo(() => {
    const msgA = activeError && "Failed to load your workspace.";
    const msgL = listError && "Please check your internet.";
    return [msgA, msgL].filter(Boolean).join(" ");
  }, [activeError, listError]);

  const onSelectOrganization = useCallback(async (id: string) => {
    setSavingStoreId(id);
    try {
      const result = await authClient.organization.setActive({
        organizationId: id,
      });

      if (result.error) {
        toast.error(
          result.error.message ||
            "Error " + result.error.status + ": " + result.error.statusText
        );
      } else {
        refetchActive();
      }
    } catch (error) {
      console.error(error);
      toast.error("An unexpected error occurred.");
    } finally {
      setSavingStoreId(null);
    }
  }, [refetchActive]);

  useEffect(() => {
    if (!organizations || organizations.length !== 1) return;
    if (selectedStore || savingStoreId) return;
    const storeId = organizations[0]?.id;
    if (storeId) onSelectOrganization(storeId);
  }, [organizations, selectedStore, savingStoreId, onSelectOrganization]);

  function handleRetry() {
    refetchActive();
    refetchList();
  }

  const isUnauthorized =
    activeError?.status === 401 || listError?.status === 401;

  const showList =
    !isLoading &&
    !hasError &&
    Array.isArray(organizations) &&
    organizations.length > 0;

  // Auto-open dialog when no selected store and client is ready
  useEffect(() => {
    if (!selectedStore && isClient && !isLoading && !open) {
      setOpen(true);
    } else if (selectedStore && open) {
      setOpen(false);
    }
  }, [selectedStore, isClient, isLoading, open]);

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          {isLoading && <LoadingHeader />}
          {!isLoading && hasError && (
            <ErrorHeader
              message={errorMessage}
              isUnauthorized={isUnauthorized}
            />
          )}
          {showList && <ListHeader />}
          {!isLoading &&
            !hasError &&
            Array.isArray(organizations) &&
            organizations.length === 0 && <EmptyHeader />}
        </AlertDialogHeader>

        {!isLoading && hasError && (
          <ErrorBody
            onRetry={handleRetry}
            activeError={activeError}
            listError={listError}
          />
        )}
        {showList && (
          <ListBody
            organizations={organizations}
            savingStoreId={savingStoreId}
            onSelect={onSelectOrganization}
          />
        )}
        {!isLoading &&
          !hasError &&
          Array.isArray(organizations) &&
          organizations.length === 0 && (
            <EmptyBody
              onWorkspaceCreated={() => {
                router.refresh();
                refetchList();
                refetchActive();
              }}
            />
          )}
      </AlertDialogContent>
    </AlertDialog>
  );
}
