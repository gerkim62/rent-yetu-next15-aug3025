"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  Credenza,
  CredenzaContent,
  CredenzaDescription,
  CredenzaFooter,
  CredenzaHeader,
  CredenzaTitle,
  CredenzaTrigger,
  CredenzaBody,
  CredenzaClose,
} from "@/components/credenza";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pencil } from "lucide-react";

import { toast } from "sonner";
import { updateWorkspace } from "../actions/update-workspace";
import { useRouter } from "nextjs-toploader/app";
import { authClient } from "@/lib/auth-client";
import { useAction } from "next-safe-action/hooks";

interface RenameWorkspaceDialogProps {
  organizationId: string;
  currentName: string;
  onSuccess?: () => void;
}

export function RenameWorkspaceDialog({
  organizationId,
  currentName,
  onSuccess,
}: RenameWorkspaceDialogProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(currentName);
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const { refetch: refetchActiveOrganization } =
    authClient.useActiveOrganization();

  const { execute, isExecuting: isActionPending } = useAction(updateWorkspace, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success(data.message);
        startTransition(async () => {
          router.refresh();
          await refetchActiveOrganization();
          setOpen(false);
          onSuccess?.();
        });
      } else {
        toast.error(data?.message || "Failed to rename workspace");
      }
    },
    onError: ({ error }) =>
      toast.error(error.serverError || "An unexpected error occurred"),
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (name.trim() === currentName) {
      toast.info("No changes made");
      setOpen(false);
      return;
    }

    execute({
      name: name.trim(),
      organizationId,
    });
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!isActionPending && !isPending) {
      setOpen(newOpen);
      if (newOpen) {
        setName(currentName);
      }
    }
  };

  return (
    <Credenza open={open} onOpenChange={handleOpenChange}>
      <CredenzaTrigger asChild>
        <Button variant="ghost" size="sm">
          <Pencil className="h-4 w-4" />
          Rename
        </Button>
      </CredenzaTrigger>
      <CredenzaContent className="sm:max-w-[425px] ">
        <form onSubmit={handleSubmit}>
          <CredenzaHeader>
            <CredenzaTitle>Rename Workspace</CredenzaTitle>
            <CredenzaDescription>
              Enter a new name for your workspace. This will be visible to all
              members.
            </CredenzaDescription>
          </CredenzaHeader>
          <CredenzaBody>
            <div className="grid gap-2 sm:my-4">
              <Label htmlFor="name">Workspace Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter workspace name"
                disabled={isActionPending || isPending}
                minLength={2}
                maxLength={50}
                required
              />
            </div>
          </CredenzaBody>
          <CredenzaFooter>
            <CredenzaClose asChild>
              <Button
                type="button"
                variant="outline"
                disabled={isActionPending || isPending}
              >
                Cancel
              </Button>
            </CredenzaClose>
            <Button type="submit" disabled={isActionPending || isPending}>
              {isActionPending
                ? "Renaming..."
                : isPending
                ? "Refreshing..."
                : "Rename"}
            </Button>
          </CredenzaFooter>
        </form>
      </CredenzaContent>
    </Credenza>
  );
}
