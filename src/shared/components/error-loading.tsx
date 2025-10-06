"use client";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { cn } from "@/lib/utils";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { useRouter } from "nextjs-toploader/app";
import { useTransition } from "react";
import { ComponentProps } from "react";

interface ErrorLoadingProps {
  title: string;
  subtitle?: string;
  icon?: ComponentProps<typeof EmptyMedia>["children"];
  refreshLabel?: string;
}

export function ErrorLoading({
  title,
  subtitle,
  icon = <AlertTriangle />,
  refreshLabel = "Try Again",
}: ErrorLoadingProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleRefresh() {
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">{icon}</EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        {subtitle && <EmptyDescription>{subtitle}</EmptyDescription>}
      </EmptyHeader>
      <EmptyContent>
        <Button onClick={handleRefresh} variant="outline" disabled={isPending}>
          <RefreshCw
            className={cn("mr-2 h-4 w-4", isPending && "animate-spin")}
          />
          {refreshLabel}
        </Button>
      </EmptyContent>
    </Empty>
  );
}
