"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BackOrHomeBtnSkeleton } from "@/features/shared/components/back-or-home-btn";
import { app } from "@/features/shared/constants/app";
import useRedirectUrl from "@/hooks/use-redirect-url";
import { authClient } from "@/lib/auth-client";
import dynamic from "next/dynamic";
import { useState } from "react";
import { toast } from "sonner";

const BackOrHomeBtn = dynamic(
  () => import("@/features/shared/components/back-or-home-btn"),
  {
    ssr: false,
    loading: BackOrHomeBtnSkeleton,
  }
);

export default function AuthenticatePage() {
  const [isLoading, setIsLoading] = useState(false);
  const { redirectUrl } = useRedirectUrl();
  let hasRedirected = false;

  const handleGoogleSignIn = async () => {
    hasRedirected = false;
    setIsLoading(true);
    try {
      const res = await authClient.signIn.social({
        provider: "google",
        callbackURL: redirectUrl, // Redirect to home page after successful login
      });

      console.log(res);

      if (res.error) {
        toast.error(
          res.error.message || "Sorry, an unexpected error has occured."
        );
      }

      if (res.data?.redirect) {
        hasRedirected = true;
      }
    } catch (error) {
      console.error("error during google sign in", error);
      toast.error("Sorry, something went wrong.");
    } finally {
      if (!hasRedirected) setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen container mx-auto px-4">
      {/* Header with Back button and App name */}
      <div className="flex items-center justify-between max-w-6xl mx-auto mb-8 pt-4 absolute">
        <BackOrHomeBtn />
      </div>

      {/* Login Card */}
      <div className="flex items-center justify-center  min-h-screen">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold text-center">
              Welcome to {app.name}
            </CardTitle>
            <CardDescription className="text-center">
              Sign in to your account to continue
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
        <Button
  onClick={handleGoogleSignIn}
  disabled={isLoading}
  className="w-full bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 shadow-sm transition-colors duration-200 disabled:opacity-60 disabled:cursor-not-allowed dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-200 dark:border-gray-600"
  size="lg"
  variant="outline"
>
  {isLoading ? (
    <>
      <svg
        className="mr-2 size-5 animate-spin text-gray-500 dark:text-gray-400"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        ></circle>
        <path
          className="opacity-75"
          fill="currentColor"
          d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        ></path>
      </svg>
      Signing in...
    </>
  ) : (
    <>
      <svg
        className="mr-2 size-5"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          fill="#4285F4"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        ></path>
        <path
          fill="#34A853"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        ></path>
        <path
          fill="#FBBC05"
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        ></path>
        <path
          fill="#EA4335"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        ></path>
      </svg>
      Continue with Google
    </>
  )}
</Button>

            <div className="text-xs text-muted-foreground text-center mt-4">
              By continuing, you agree to our Terms of Service and Privacy
              Policy.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
