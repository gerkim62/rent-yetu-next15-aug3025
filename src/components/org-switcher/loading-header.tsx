import { Loader2 } from "lucide-react";
import {
  AlertDialogTitle,
  AlertDialogDescription,
} from "@/components/ui/alert-dialog";

export function LoadingHeader() {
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
