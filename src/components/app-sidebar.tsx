"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { app } from "@/shared/constants/app";
import { TenantsIcon, UnitsIcon } from "@/shared/components/icons";
import {
  Building2,
  CreditCard,
  DollarSign,
  Folder,
  HistoryIcon,
  MessageSquare,
  Percent,
  Receipt,
  Settings,
  Shield,
  UserX,
  Wrench,
  Crown,
} from "lucide-react";
import { Route } from "next";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";
import { Suspense } from "react";

interface NavigationItem {
  title: string;
  url?: Route;
  icon: React.ComponentType<{ className?: string }>;
  items?: NavigationSubItem[];
  badge?: string;
}

interface NavigationSubItem {
  title: string;
  url: Route;
  icon?: React.ComponentType<{ className?: string }>;
  badge?: string;
}

// Property management items
const propertyNavigation: NavigationItem[] = [
  { title: "Properties", url: "/properties", icon: Building2 },
  { title: "Units", url: "/units", icon: UnitsIcon },
  { title: "Active Tenants", url: "/tenants", icon: TenantsIcon },
  { title: "Removed Tenants", url: "/removed-tenants", icon: UserX },
];

// Financial management items
const financialNavigation: NavigationItem[] = [
  { title: "Rent Payments", url: "/payments", icon: CreditCard },
  { title: "Extra Charges", url: "/extra-charges", icon: Receipt },
  { title: "Discounts", url: "/discounts", icon: Percent },
  { title: "Manage Rent", url: "/rent", icon: DollarSign },
];

// Operations items
const operationsNavigation: NavigationItem[] = [
  { title: "Expenses", url: "/expenses", icon: Receipt },
  { title: "Maintenance", url: "/maintenance-requests", icon: Wrench },
  { title: "Documents", url: "/documents", icon: Folder },
  { title: "Messages", url: "/sms", icon: MessageSquare },
];

// System items
const systemNavigation: NavigationItem[] = [
  { title: "Subscription", url: "/subscription", icon: Crown },
  { title: "Access Control", url: "/access-control", icon: Shield },
  { title: "Activity Log", url: "/activity-log", icon: HistoryIcon },
  { title: "Settings", url: "/settings", icon: Settings },
];

function SidebarNavigation() {
  const pathname = usePathname();

  const isActive = (url: string | undefined) => {
    if (!url) return false;
    if (url !== "/" && pathname.endsWith(url)) return true;
    return false;
  };

  const renderNavigationGroup = (items: NavigationItem[]) => (
    <SidebarMenu className="gap-1">
      {items.map((item) => (
        <SidebarMenuItem key={item.title}>
          {item.items ? (
            <>
              <SidebarMenuButton
                tooltip={item.title}
                className="w-full justify-start font-medium"
              >
                <div className="flex items-center gap-3">
                  <item.icon className="size-4" />
                  <span>{item.title}</span>
                </div>
              </SidebarMenuButton>
              <SidebarMenuSub className="ml-6 mt-1 space-y-0.5 border-l border-sidebar-border/50 pl-4">
                {item.items.map((subItem) => (
                  <SidebarMenuSubItem key={subItem.title}>
                    <SidebarMenuSubButton
                      asChild
                      className={cn(
                        "h-8 text-sm font-normal",
                        isActive(subItem.url) &&
                        "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                      )}
                    >
                      <Link
                        href={subItem.url}
                        className="flex items-center gap-3"
                      >
                        {subItem.icon && (
                          <subItem.icon className="size-3.5" />
                        )}
                        <span>{subItem.title}</span>
                        {subItem.badge && (
                          <span className="ml-auto text-xs bg-sidebar-accent px-1.5 py-0.5 rounded-full">
                            {subItem.badge}
                          </span>
                        )}
                      </Link>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                ))}
              </SidebarMenuSub>
            </>
          ) : (
            <SidebarMenuButton
              asChild
              tooltip={item.title}
              className={cn(
                "w-full justify-start font-medium",
                isActive(item.url) &&
                  "bg-sidebar-accent text-sidebar-accent-foreground"
              )}
            >
              <Link href={item.url || "#"} className="flex items-center gap-3">
                <item.icon className="size-4" />
                <span>{item.title}</span>
                {item.badge && (
                  <span className="ml-auto text-xs bg-sidebar-accent px-1.5 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
              </Link>
            </SidebarMenuButton>
          )}
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );

  return (
    <SidebarContent className="gap-0 overflow-x-hidden scrollbar-thin">
      {/* Management */}
      <SidebarGroup className="py-4">
        <SidebarGroupLabel className="px-2 text-xs font-medium text-sidebar-foreground/70 uppercase tracking-wider">
          Management
        </SidebarGroupLabel>
        <SidebarGroupContent>
          {renderNavigationGroup(propertyNavigation)}
        </SidebarGroupContent>
      </SidebarGroup>

      <SidebarSeparator className="mx-4" />

      {/* Financial Management */}
      <SidebarGroup className="py-4">
        <SidebarGroupLabel className="px-2 text-xs font-medium text-sidebar-foreground/70 uppercase tracking-wider">
          Financial
        </SidebarGroupLabel>
        <SidebarGroupContent>
          {renderNavigationGroup(financialNavigation)}
        </SidebarGroupContent>
      </SidebarGroup>

      <SidebarSeparator className="mx-4" />

      {/* Operations */}
      <SidebarGroup className="py-4">
        <SidebarGroupLabel className="px-2 text-xs font-medium text-sidebar-foreground/70 uppercase tracking-wider">
          Operations
        </SidebarGroupLabel>
        <SidebarGroupContent>
          {renderNavigationGroup(operationsNavigation)}
        </SidebarGroupContent>
      </SidebarGroup>

      <SidebarSeparator className="mx-4" />

      {/* Administration */}
      <SidebarGroup className="py-4">
        <SidebarGroupLabel className="px-2 text-xs font-medium text-sidebar-foreground/70 uppercase tracking-wider">
          Administration
        </SidebarGroupLabel>
        <SidebarGroupContent>
          {renderNavigationGroup(systemNavigation)}
        </SidebarGroupContent>
      </SidebarGroup>
    </SidebarContent>
  );
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar variant="inset" className="border-r " {...props}>
      <SidebarHeader className="border-b py-0! pb-2! border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              asChild
              className="data-[state=open]:bg-sidebar-accent"
            >
              <Link href="/home" className="flex items-center gap-3 px-3">
                <div className="flex aspect-square size-8 items-center justify-center rounded-md  text-primary-foreground">
                  <Image
                    src={"/logo.png"}
                    alt={app.name + " logo"}
                    width={48}
                    height={48}
                    className="size-8 bg-primary rounded"
                  />
                </div>
                <div className="flex flex-col items-start text-sm">
                  <span className="font-semibold text-sidebar-foreground">
                    {app.name}
                  </span>
                  <span className="text-xs text-sidebar-foreground/70">
                    Property Management
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <Suspense fallback={
        <div className="flex-1 space-y-2 p-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-8 bg-muted animate-pulse rounded" />
          ))}
        </div>
      }>
        <SidebarNavigation />
      </Suspense>

      <SidebarRail />
    </Sidebar>
  );
}
