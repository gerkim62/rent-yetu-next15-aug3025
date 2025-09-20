import {
  AlertDialogTitle,
  AlertDialogDescription,
} from "@/components/ui/alert-dialog";

export function EmptyHeader() {
  return (
    <>
      <AlertDialogTitle>Get Started</AlertDialogTitle>
      <AlertDialogDescription>
        Please create your workspace to get started.
      </AlertDialogDescription>
    </>
  );
}
