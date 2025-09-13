import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BackOrHomeBtnSkeleton } from '@/features/shared/components/back-or-home-btn';
import { UserX } from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';

const BackOrHomeBtn = dynamic(
  () => import('@/features/shared/components/back-or-home-btn'),
  {
    // https://github.com/PostHog/posthog/issues/26016#issuecomment-2629036307
    // i know, i know... but it works
    ssr: !!false,
    loading: () => <BackOrHomeBtnSkeleton />
  }
);



export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card className="w-full max-w-md mx-4">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 p-3 bg-destructive/10 rounded-full w-fit">
            <UserX className="h-8 w-8 text-destructive" />
          </div>
          <CardTitle className="text-2xl font-bold">Unauthorized</CardTitle>
          <CardDescription>
            You need to sign in to access this page. Please log in with your credentials.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center text-6xl font-bold text-muted-foreground">
            401
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <BackOrHomeBtn variant="outline" className="flex-1" />
            <Button asChild className="flex-1">
              <Link href="/auth">
                Sign In
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
