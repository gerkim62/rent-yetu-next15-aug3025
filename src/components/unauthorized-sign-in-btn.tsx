"use client";

import { Button } from "@/components/ui/button";
import { REDIRECT_URL_PARAM_NAME } from "@/shared/constants/utils";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";

function UnauthorizedSignInBtnContent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  
  // Build the current URL with query params
  const currentUrl = searchParams.toString() 
    ? `${pathname}?${searchParams.toString()}`
    : pathname;
  
  // Only add redirect if not already on /auth or /unauthorized
  const shouldRedirect = pathname !== "/auth" && pathname !== "/unauthorized";
  const authUrl = shouldRedirect 
    ? `/auth?${REDIRECT_URL_PARAM_NAME}=${encodeURIComponent(currentUrl)}`
    : "/auth";

  return (
    <Button asChild className="flex-1">
      <Link href={authUrl}>Sign In</Link>
    </Button>
  );
}

export function UnauthorizedSignInBtn() {
  return (
    <Suspense fallback={
      <Button className="flex-1" disabled>Sign In</Button>
    }>
      <UnauthorizedSignInBtnContent />
    </Suspense>
  );
}
