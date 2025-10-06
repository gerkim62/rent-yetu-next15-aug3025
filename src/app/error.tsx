'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from "@/lib/utils";
import { BackOrHomeBtnSkeleton } from "@/shared/components/back-or-home-btn";
import { AlertTriangle, RefreshCw } from "lucide-react";
import dynamic from "next/dynamic";
import { useRouter } from "nextjs-toploader/app";
import { useTransition } from "react";

const BackOrHomeBtn = dynamic(
  () => import("@/shared/components/back-or-home-btn"),
  {
    // https://github.com/PostHog/posthog/issues/26016#issuecomment-2629036307
    // i know, i know... but it works
    ssr: !!false,
    loading: () => <BackOrHomeBtnSkeleton />,
  }
);

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  const [isPending, startTransition] = useTransition();

  const router = useRouter();
  function handleReset() {
    startTransition(() => {
      // calling order does not matter
      reset();
      router.refresh();
    });
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card className="w-full max-w-md mx-4">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 p-3 bg-destructive/10 rounded-full w-fit">
            <AlertTriangle className="h-8 w-8 text-destructive" />
          </div>
          <CardTitle className="text-2xl font-bold">
            Something went wrong
          </CardTitle>
          <CardDescription>
            An unexpected error has occurred. We apologize for the
            inconvenience.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center text-6xl font-bold text-muted-foreground">
            500
          </div>
          {process.env.NODE_ENV === "development" && (
            <details className="text-sm bg-muted p-3 rounded-md">
              <summary className="cursor-pointer font-medium mb-2">
                Error Details (Development)
              </summary>
              <pre className="text-xs overflow-auto whitespace-pre-wrap">
                {error.message}
                {error.digest && `\nError ID: ${error.digest}`}
              </pre>
            </details>
          )}
          <div className="flex flex-col sm:flex-row gap-2 space-y-2 sm:space-y-0">
            <Button
              disabled={isPending}
              onClick={handleReset}
              variant="outline"
              className="flex-1"
            >
              <RefreshCw
                className={cn("size-4 mr-2", isPending && "animate-spin")}
              />
              Try Again
            </Button>
            <BackOrHomeBtn className="flex-1" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
