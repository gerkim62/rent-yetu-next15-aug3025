"use client";

import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import useScrollAwareNav from "@/hooks/use-scroll-aware-nav";
import { cn } from "@/lib/utils";
import UserButton from "./user-button";
import Breadcrumbs from "@/components/breadcrumbs";
import { Suspense } from "react";

const AppHeader = () => {
  const { showNav } = useScrollAwareNav();

  return (
    <header
      className={cn(
        "border-b flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12 w-full sticky top-0 z-40 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60",
        "transition-all duration-300 will-change-transform bg-background sm:container mx-auto",
        showNav ? "top-0" : "-top-20"
      )}
    >
      <div className="flex items-center gap-2 px-2 sm:px-4 flex-1 min-w-0">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mx-1 h-5" />
        <Suspense fallback={
          <div className="flex items-center gap-1">
            <Skeleton className="h-4 w-4" />
            <Skeleton className="h-4 w-16" />
          </div>
        }>
          <Breadcrumbs className="hidden xs:block" />
        </Suspense>
      </div>

      <div className="flex items-center gap-3 pr-2 sm:pr-4">
        <UserButton />
      </div>
    </header>
  );
};

export default AppHeader;
