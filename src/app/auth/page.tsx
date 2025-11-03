import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { app } from "@/shared/constants/app";
import { BackOrHomeBtnSkeleton } from "@/shared/components/back-or-home-btn";
import { REDIRECT_URL_PARAM_NAME } from "@/shared/constants/utils";
import { auth } from "@/lib/auth";
import { getHeadersSafely } from "@/lib/cached-auth-fns";
import { redirect } from "next/navigation";
import dynamic from "next/dynamic";
import type { Metadata } from "next";
import { env } from "@/env";

export const metadata: Metadata = {
  title: "Sign In",
  description: `Sign in to your ${app.name} account to manage your rental properties, tenants, and more.`,
  openGraph: {
    title: `Sign In | ${app.name}`,
    description: `Access your ${app.name} account`,
    url: `${env.NEXT_PUBLIC_APP_URL}/auth`,
  },
  robots: {
    index: false,
    follow: true,
  },
};

const AuthButton = dynamic(
  () =>
    import("@/features/auth/components/auth-btn").then(
      (AuthButton) => AuthButton
    ),
  {
    // https://github.com/PostHog/posthog/issues/26016#issuecomment-2629036307
    // i know, i know... but it works
    ssr: !!false,
    loading: () => (
      <div className="h-10 w-full bg-gray-200 animate-pulse rounded-md" />
    ),
  }
);

const BackOrHomeBtn = dynamic(
  () => import("@/shared/components/back-or-home-btn"),
  {
    // https://github.com/PostHog/posthog/issues/26016#issuecomment-2629036307
    // i know, i know... but it works
    ssr: !!false,
    loading: () => <BackOrHomeBtnSkeleton />,
  }
);

export default async function AuthenticatePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const headersList = await getHeadersSafely();
  const session = await auth.api.getSession({ headers: headersList });

  if (session?.user) {
    const params = await searchParams;
    const nextParam = params[REDIRECT_URL_PARAM_NAME];
    const redirectUrl = typeof nextParam === "string" ? nextParam : "/home";
    redirect(redirectUrl);
  }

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
            <AuthButton provider="google" />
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
