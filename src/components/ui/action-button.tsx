"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { LoadingSwap } from "@/components/ui/loading-swap";
import { ActionResult, getReadableActionResult } from "@/lib/safe-action";
import { type ComponentProps, type ReactNode, useState } from "react";
import { toast } from "sonner";

export function ActionButton({
  action,
  requireAreYouSure = false,
  areYouSureDescription = "This action cannot be undone.",
  yesText = "Yes",
  cancelText = "Cancel",
  ...props
}: ComponentProps<typeof Button> & {
  action: () => Promise<ActionResult>;
  requireAreYouSure?: boolean;
  areYouSureDescription?: ReactNode;
  yesText?: string;
    cancelText?: string;
}) {
  const [isLoading, setIsLoading] = useState(false);

  async function performAction() {
    setIsLoading(true);
    try {
      const data = await action();

      const { message, success } = getReadableActionResult(data);

      if (success) {
        toast.success(message || "Success");
      } else {
        toast.error(message || "Error");
      }
    } finally {
      setIsLoading(false);
    }
  }



  if (requireAreYouSure) {
    return (
      <AlertDialog open={isLoading ? true : undefined}>
        <AlertDialogTrigger asChild>
          {(<Button {...props} />)}
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              {areYouSureDescription}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isLoading}>
              {cancelText}
            </AlertDialogCancel>
            <AlertDialogAction disabled={isLoading} onClick={performAction}>
              <LoadingSwap isLoading={isLoading}>{yesText}</LoadingSwap>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }

  return (
    <Button
      {...props}
      disabled={props.disabled ?? isLoading}
      onClick={(e) => {
        performAction();
        props.onClick?.(e);
      }}
    >
      <LoadingSwap
        isLoading={isLoading}
        className="inline-flex items-center gap-2"
      >
        {props.children}
      </LoadingSwap>
    </Button>
  );
}
