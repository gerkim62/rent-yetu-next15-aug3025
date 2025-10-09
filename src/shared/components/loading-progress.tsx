
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Loader2 } from 'lucide-react';

export default function LoadingProgress({ 
  message = "Loading...", 
  percentage = 0,
  isOpen = true
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 h-screen z-50 flex items-center justify-center bg-background/80 backdrop-blur-xs">
      <Card className="w-full max-w-md mx-4 shadow-2xl">
        <CardContent className="">
          <div className="flex items-center space-x-4">
            <Loader2 className="h-8 w-8 animate-spin text-primary flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-foreground">{message}</p>
                <span className="text-sm font-semibold text-foreground">
                  {Math.round(percentage)}%
                </span>
              </div>
              <Progress value={percentage} className="h-2" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}