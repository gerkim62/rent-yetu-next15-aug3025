import { AlertCircle } from "lucide-react";
import {
  AlertDialogTitle,
  AlertDialogDescription,
} from "@/components/ui/alert-dialog";

interface ErrorHeaderProps {
  message?: string;
  isUnauthorized?: boolean;
}

export function ErrorHeader({ message, isUnauthorized }: ErrorHeaderProps) {
  const title = isUnauthorized
    ? "Authentication Required"
    : "Could not load workspace";
  const description = isUnauthorized
    ? "You need to log in to access your workspace."
    : message || "Something went wrong. Please try again.";

  return (
    <>
      <AlertDialogTitle className="flex items-center gap-2 text-destructive">
        <AlertCircle className="h-4 w-4" />
        {title}
      </AlertDialogTitle>
      <AlertDialogDescription>{description}</AlertDialogDescription>
    </>
  );
}
