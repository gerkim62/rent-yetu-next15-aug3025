"use client";

import { type ComponentProps, type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { toast } from "sonner";
import { LoadingSwap } from "@/components/ui/loading-swap";
import {
  AlertDialog,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ActionResult, getReadableActionResult } from "@/lib/safe-action";

export function ActionButton({
  action,
  requireAreYouSure = false,
  areYouSureDescription = "This action cannot be undone.",
  yesText = "Yes",
  cancelText = "Cancel",
  tooltip,
  ...props
}: ComponentProps<typeof Button> & {
  action: () => Promise<ActionResult>;
  requireAreYouSure?: boolean;
  areYouSureDescription?: ReactNode;
  yesText?: string;
  cancelText?: string;
  tooltip?: ReactNode;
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

  const maybeWrapWithTooltip = (node: ReactNode) => {
    if (!tooltip) return node;
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>{node}</TooltipTrigger>
          <TooltipContent>{tooltip}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  };

  if (requireAreYouSure) {
    return (
      <AlertDialog open={isLoading ? true : undefined}>
        <AlertDialogTrigger asChild>
          {maybeWrapWithTooltip(<Button {...props} />)}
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

  return maybeWrapWithTooltip(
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
