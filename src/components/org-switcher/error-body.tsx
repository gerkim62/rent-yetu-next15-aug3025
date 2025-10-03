"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { BetterFetchError } from "better-auth/react";
import { REDIRECT_URL_PARAM_NAME } from "@/shared/constants/utils";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";

interface ErrorBodyProps {
  onRetry: () => void;
  activeError: BetterFetchError | null;
  listError: BetterFetchError | null;
}

function ErrorBodyContent({ onRetry, activeError, listError }: ErrorBodyProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  const isUnauthorized =
    activeError?.status === 401 || listError?.status === 401;

  if (isUnauthorized) {
    // Build the current URL with query params
    const currentUrl = searchParams.toString() 
      ? `${pathname}?${searchParams.toString()}`
      : pathname;
    
    // Only add redirect if not already on /auth
    const authUrl = pathname !== "/auth"
      ? `/auth?${REDIRECT_URL_PARAM_NAME}=${encodeURIComponent(currentUrl)}`
      : "/auth";
      
    return (
      <div className="flex items-center justify-between gap-3 py-2">
        <Button asChild>
          <Link href={authUrl}>Login</Link>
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

export function ErrorBody(props: ErrorBodyProps) {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-between gap-3 py-2">
        <Button variant="outline" disabled>
          Loading...
        </Button>
      </div>
    }>
      <ErrorBodyContent {...props} />
    </Suspense>
  );
}
