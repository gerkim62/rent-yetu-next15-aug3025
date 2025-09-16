import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BackOrHomeBtnSkeleton } from '@/features/shared/components/back-or-home-btn';
import { ShieldX } from 'lucide-react';
import dynamic from 'next/dynamic';

const BackOrHomeBtn = dynamic(
  () => import('@/features/shared/components/back-or-home-btn'),
  {
       // https://github.com/PostHog/posthog/issues/26016#issuecomment-2629036307
    // i know, i know... but it works
    ssr: !!false,
    loading: () => <BackOrHomeBtnSkeleton />
  }
);

export default function ForbiddenPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card className="w-full max-w-md mx-4">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 p-3 bg-destructive/10 rounded-full w-fit">
            <ShieldX className="h-8 w-8 text-destructive" />
          </div>
          <CardTitle className="text-2xl font-bold">Access Forbidden</CardTitle>
          <CardDescription>
            You don&apos;t have permission to access this resource. Please
            contact your administrator if you believe this is an error.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center text-6xl font-bold text-muted-foreground">
            403
          </div>
          <div className="flex justify-center">
            <BackOrHomeBtn />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
