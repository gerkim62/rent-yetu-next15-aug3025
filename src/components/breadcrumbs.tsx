"use client";

import { cn } from "@/lib/utils";
import { ChevronRight, Home } from "lucide-react";
import React, { ReactNode } from "react";

// Import shadcn components
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Skeleton } from "@/components/ui/skeleton";
import useBreadcrumbs from "@/hooks/use-breadcrumbs";
import Link from "next/link";
import { UrlObject } from "url";

interface BreadcrumbsProps {
  className?: string;
  defaultCrumb?: {
    icon: ReactNode;
    path: string;
    label: string;
  };
}

const Breadcrumbs: React.FC<BreadcrumbsProps> = ({
  className,
  defaultCrumb = {
    icon: <Home className="h-4 w-4" />,
    label: "Dashboard",
    path: "/",
  },
}) => {
  const { breadcrumbs, loading, count } = useBreadcrumbs();

  if (breadcrumbs && count === 0) {
    return null;
  }

  if (loading || !breadcrumbs?.length) {
    return (
      <Breadcrumb className={cn("py-2", className)}>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild className="flex items-center">
           
              <Link href={defaultCrumb.path as unknown as UrlObject}>
                {defaultCrumb.icon}
                <span className="sr-only">{defaultCrumb.label}</span>
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator>
            <ChevronRight className="h-4 w-4" />
          </BreadcrumbSeparator>

          {/* Skeleton loaders for breadcrumbs */}
          {[...Array(count)].map((_, i) => (
            <React.Fragment key={i}>
              <BreadcrumbItem>
                <Skeleton className="h-4 w-20" />
              </BreadcrumbItem>
              {i < count - 1 && (
                <BreadcrumbSeparator>
                  <ChevronRight className="h-4 w-4" />
                </BreadcrumbSeparator>
              )}
            </React.Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>
    );
  }

  return (
    <Breadcrumb className={cn("py-2", className)}>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink
            asChild
            className="flex items-center hover:text-primary"
          >
            <Link href={defaultCrumb.path as unknown as UrlObject}>
              {defaultCrumb.icon}
              <span className="sr-only">{defaultCrumb.label}</span>
            </Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator>
          <ChevronRight className="h-4 w-4" />
        </BreadcrumbSeparator>

        {breadcrumbs.map((breadcrumb, index) => (
          <React.Fragment key={breadcrumb.path}>
            <BreadcrumbItem>
              {index === count - 1 ? (
                <BreadcrumbPage className="font-medium">
                  {breadcrumb.label}
                </BreadcrumbPage>
              ) : (
                <BreadcrumbLink
                  asChild
                  className="hover:text-primary transition-colors"
                >
                  <Link href={breadcrumb.path as unknown as UrlObject}>{breadcrumb.label}</Link>
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>

            {index < count - 1 && (
              <BreadcrumbSeparator>
                <ChevronRight className="h-4 w-4" />
              </BreadcrumbSeparator>
            )}
          </React.Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
};

export default Breadcrumbs;