import { Button } from "@/components/ui/button";
import Link from "next/link";
import { BetterFetchError } from "better-auth/react";

interface ErrorBodyProps {
  onRetry: () => void;
  activeError: BetterFetchError | null;
  listError: BetterFetchError | null;
}

export function ErrorBody({ onRetry, activeError, listError }: ErrorBodyProps) {
  const isUnauthorized =
    activeError?.status === 401 || listError?.status === 401;

  if (isUnauthorized) {
    return (
      <div className="flex items-center justify-between gap-3 py-2">
        <Button asChild>
          <Link href="/auth">Login</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <Button variant="outline" onClick={onRetry}>
        Retry
      </Button>
    </div>
  );
}
