"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import useBack from "@/hooks/use-back";
import { cn } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "nextjs-toploader/app";
import { ComponentProps } from "react";

type Props = Exclude<ComponentProps<typeof Button>, "onClick">;
export default function BackOrHomeBtn(props: Props) {
  const {className, ...rest} = props;

  const { canGoBack, goBack } = useBack();
  const router = useRouter();
  return (
    <Button
      variant={"ghost"}
      onClick={() => (canGoBack ? goBack() : router.push("/"))}
      {...rest}
      className={cn("p-2 py-0!", className)}
    
    >
      {
        <span className="mr-2 h-4 w-4">
          <ArrowLeft className="h-4 w-4" />
        </span>
      }
      {canGoBack ? "Back" : "Dashboard"}
    </Button>
  );
}

export function BackOrHomeBtnSkeleton() {
  return (
    <Skeleton className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium h-9 px-3 py-2">
      {/* Icon skeleton - matches ArrowLeft with h-4 w-4 and mr-2 */}
      <Skeleton className="h-4 w-4 mr-2 bg-accent/70" />
      {/* Text skeleton - matches "Go Back"/"Go Home" (7 characters) */}
      <Skeleton className="h-4 w-16 bg-accent/70" />
    </Skeleton>
  );
}
