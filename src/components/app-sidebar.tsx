"use client";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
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
import { ThemeSwitcher } from "@/components/theme-switcher";
import { cn } from "@/lib/utils";
import {
  Building2,
  ChevronRight,
  CreditCard,
  DollarSign,
  HistoryIcon,
  Home,
  Percent,
  Receipt,
  Shield,
  Users,
} from "lucide-react";
import { Route } from "next";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";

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
  { title: "Units", url: "/units", icon: Home },
  { title: "Tenants", url: "/tenants", icon: Users },
];

// Financial management items
const financialNavigation: NavigationItem[] = [
  { title: "Payments", url: "/payments", icon: CreditCard },
  { title: "Expenses", url: "/expenses", icon: Receipt },
  { title: "Discounts", url: "/discounts", icon: Percent },
  { title: "Manage Rent", url: "/rent", icon: DollarSign },
];

// Operations items
const operationsNavigation: NavigationItem[] = [
  // {
  //   title: "Communications",
  //   icon: MessageSquare,
  //   items: [
  //     { title: "Send Messages", url: "/communications/send" },
  //     { title: "Rent Reminders", url: "/communications/reminders" },
  //     { title: "Templates", url: "/communications/templates" },
  //   ],
  // },
  // {
  //   title: "Maintenance",
  //   icon: Wrench,
  //   items: [
  //     { title: "Requests", url: "/maintenance/requests" },
  //     { title: "Create Request", url: "/maintenance/create" },
  //     { title: "Scheduled", url: "/maintenance/scheduled" },
  //   ],
  // },
];

// System items
const systemNavigation: NavigationItem[] = [
  { title: "Workspace Settings", url: "/workspace-settings", icon: Shield },
  { title: "Activity Log", url: "/activity-log", icon: HistoryIcon },
];

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();

  const isActive = (url: string | undefined) => {
    if (!url) return false;
    if (url === "/" && pathname === "/") return true;
    if (url !== "/" && pathname.startsWith(url)) return true;
    return false;
  };

  const isParentActive = (items: NavigationSubItem[]) => {
    return items.some((item) => isActive(item.url));
  };

  const renderNavigationGroup = (items: NavigationItem[]) => (
    <SidebarMenu className="gap-1">
      {items.map((item) => (
        <SidebarMenuItem key={item.title}>
          {item.items ? (
            <Collapsible
              defaultOpen={isParentActive(item.items)}
              className="group/collapsible"
            >
              <CollapsibleTrigger asChild>
                <SidebarMenuButton
                  tooltip={item.title}
                  className={cn(
                    "w-full justify-between font-medium",
                    isParentActive(item.items) &&
                      "bg-sidebar-accent text-sidebar-accent-foreground"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className="size-4" />
                    <span>{item.title}</span>
                  </div>
                  <ChevronRight className="size-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                </SidebarMenuButton>
              </CollapsibleTrigger>
              <CollapsibleContent>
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
              </CollapsibleContent>
            </Collapsible>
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
    <Sidebar variant="inset" className="border-r " {...props}>
      <SidebarHeader className="border-b py-0! pb-2! border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              asChild
              className="data-[state=open]:bg-sidebar-accent"
            >
              <Link href="/" className="flex items-center gap-3 px-3">
                <div className="flex aspect-square size-8 items-center justify-center rounded-md  text-primary-foreground">
                  <Image
                    src={"/logo.png"}
                    alt="RentYetu Logo"
                    width={48}
                    height={48}
                    className="size-8 bg-primary rounded"
                  />
                </div>
                <div className="flex flex-col items-start text-sm">
                  <span className="font-semibold text-sidebar-foreground">
                    RentYetu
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

      <SidebarContent className="gap-0 overflow-x-hidden scrollbar-thin">
        {/* Property Management */}
        <SidebarGroup className="py-4">
          <SidebarGroupLabel className="px-2 text-xs font-medium text-sidebar-foreground/70 uppercase tracking-wider">
            Property Management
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

        {/* System */}
        <SidebarGroup className="py-4">
          <SidebarGroupLabel className="px-2 text-xs font-medium text-sidebar-foreground/70 uppercase tracking-wider">
            System
          </SidebarGroupLabel>
          <SidebarGroupContent>
            {renderNavigationGroup(systemNavigation)}
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4">
        <ThemeSwitcher className="mx-auto" />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
