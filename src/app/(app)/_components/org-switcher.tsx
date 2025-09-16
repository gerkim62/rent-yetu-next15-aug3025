"use client";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { useIsClient } from "@uidotdev/usehooks";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Loader2, AlertCircle, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Organization } from "better-auth/plugins";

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
  const isClient = useIsClient();

  const hasError = Boolean(activeError || listError);
  const isLoading = isActiveLoading || isListLoading || !!savingStoreId;

  const errorMessage = useMemo(() => {
    const msgA = activeError && "Failed to load your workspace.";
    const msgL = listError && "Please check your internet.";
    return [msgA, msgL].filter(Boolean).join(" ");
  }, [activeError, listError]);

  useEffect(() => {
    if (!organizations || organizations.length !== 1) return;
    if (selectedStore || savingStoreId) return;
    const storeId = organizations[0]?.id;
    if (storeId) onSelectOrganization(storeId);
  }, [organizations, selectedStore, savingStoreId]);

  if (!isClient || selectedStore) return null;

  async function onSelectOrganization(id: string) {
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
      toast.error("An unexpected error occurred.");
    } finally {
      setSavingStoreId(null);
    }
  }

  function handleRetry() {
    refetchActive();
    refetchList();
  }

  const showList =
    !isLoading &&
    !hasError &&
    Array.isArray(organizations) &&
    organizations.length > 0;

  return (
    <AlertDialog open={!selectedStore && isClient}>
      <AlertDialogContent>
        {JSON.stringify(activeError) + JSON.stringify(listError)
        // CAN BE THIS IF NOT LOGGED IN
        // {"status":401,"statusText":"UNAUTHORIZED"}

        // SHOW LOGIN BUTTON TO /AUTH IF SO
        }
        <AlertDialogHeader>
          {isLoading && <LoadingHeader />}
          {!isLoading && hasError && <ErrorHeader message={errorMessage} />}
          {showList && <ListHeader />}
        </AlertDialogHeader>

        {!isLoading && hasError && <ErrorBody onRetry={handleRetry} />}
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
          organizations.length === 0 && <EmptyBody />}
      </AlertDialogContent>
    </AlertDialog>
  );
}

/* ---------- Subcomponents ---------- */

function LoadingHeader() {
  return (
    <>
      <AlertDialogTitle className="flex items-center gap-2">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading workspace
      </AlertDialogTitle>
      <AlertDialogDescription>
        Please wait while we load your workspace.
      </AlertDialogDescription>
    </>
  );
}

function ErrorHeader({ message }: { message?: string }) {
  return (
    <>
      <AlertDialogTitle className="flex items-center gap-2 text-destructive">
        <AlertCircle className="h-4 w-4" />
        Could not load workspace
      </AlertDialogTitle>
      <AlertDialogDescription>
        {message || "Something went wrong. Please try again."}
      </AlertDialogDescription>
    </>
  );
}

function ListHeader() {
  return (
    <>
      <AlertDialogTitle>Choose Store</AlertDialogTitle>
      <AlertDialogDescription>
        Select the store you are working with.
      </AlertDialogDescription>
    </>
  );
}

function ErrorBody({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <Button variant="outline" onClick={onRetry}>
        Retry
      </Button>
    </div>
  );
}

function ListBody({
  organizations,
  savingStoreId,
  onSelect,
}: {
  organizations: Organization[];
  savingStoreId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="space-y-4 py-4">
      {organizations.map((org) => {
        const isSavingThisStore = savingStoreId === org.id;
        return (
          <Button
            key={org.id}
            variant="outline"
            className="w-full justify-start h-auto py-2 relative"
            onClick={() => onSelect(org.id)}
            disabled={!!savingStoreId}
          >
            {isSavingThisStore && (
              <div className="absolute inset-0 flex items-center justify-center z-10 rounded-md">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
              </div>
            )}
            {org.logo ? (
              <Image
                src={org.logo}
                alt={`${org.name} logo`}
                width={24}
                height={24}
                className="mr-2 rounded-sm flex-shrink-0"
              />
            ) : (
              <div className="w-6 h-6 mr-2 bg-muted rounded-sm flex-shrink-0" />
            )}
            <div className="flex flex-col items-start overflow-hidden">
              <span className="truncate font-medium">{org.name}</span>
              <span className="text-muted-foreground text-sm font-normal truncate">
                @{org.slug}
              </span>
            </div>
          </Button>
        );
      })}
    </div>
  );
}

function EmptyBody() {
  return (
    <div className="py-2">
      <AlertDialogDescription>
        Please create your workspace to get started.
      </AlertDialogDescription>
      <div className="mt-3">
        <Button asChild variant="outline">
          <Link href="/onboarding/initial-workspace">
            Create Workspace
            <ArrowRight />
          </Link>
        </Button>
      </div>
    </div>
  );
}
