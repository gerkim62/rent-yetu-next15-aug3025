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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const { refetch: refetchActiveOrganization } =
    authClient.useActiveOrganization();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (name.trim() === currentName) {
      toast.info("No changes made");
      setOpen(false);
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await updateWorkspace({
        name: name.trim(),
        organizationId,
      });

      if (result?.data?.success) {
        toast.success(result.data.message);
        startTransition(async () => {
          router.refresh();
          await refetchActiveOrganization();
          setOpen(false);
          onSuccess?.();
        });
      } else {
        toast.error(result?.data?.message || "Failed to rename workspace");
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "An unexpected error occurred"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!isSubmitting && !isPending) {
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
                disabled={isSubmitting || isPending}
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
                disabled={isSubmitting || isPending}
              >
                Cancel
              </Button>
            </CredenzaClose>
            <Button type="submit" disabled={isSubmitting || isPending}>
              {isSubmitting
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
