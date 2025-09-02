"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  Calendar,
  ChevronRight,
  CreditCard,
  DollarSign,
  FileText,
  Home,
  MessageSquare,
  Settings,
  Shield,
  TrendingUp,
  Users,
  Wrench,
  Plus,
  Receipt,
  BarChart3,
  UserPlus,
  Send,
  FileDown,
  AlertCircle,
  Smartphone,
  User,
  HistoryIcon,
} from "lucide-react";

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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

interface NavigationItem {
  title: string;
  url?: string;
  icon: React.ComponentType<{ className?: string }>;
  items?: NavigationSubItem[];
  badge?: string;
}

interface NavigationSubItem {
  title: string;
  url: string;
  icon?: React.ComponentType<{ className?: string }>;
  badge?: string;
}

// Property management items
const propertyNavigation: NavigationItem[] = [
  {
    title: "Properties",
    icon: Building2,
    items: [
      { title: "All Properties", url: "/properties", icon: Building2 },
      { title: "Add Property", url: "/properties/add", icon: Plus },
      { title: "Units", url: "/properties/units", icon: Home },
    ],
  },
  {
    title: "Tenants",
    icon: Users,
    items: [
      { title: "All Tenants", url: "/tenants" },
      { title: "Add Tenant", url: "/tenants/add" },
      { title: "Tenant Transfer", url: "/tenants/transfer" },
    ],
  },
];

// Financial management items - converted to flat structure
const financialNavigation: NavigationItem[] = [
  {
    title: "Invoices",
    url: "/invoices",
    icon: FileText,
  },
  {
    title: "Payments",
    url: "/payments",
    icon: CreditCard,
  },
  {
    title: "Expenses",
    url: "/expenses",
    icon: Receipt,
  },
  {
    title: "Reports",
    url: "/reports",
    icon: BarChart3,
  },
];

// Operations items
const operationsNavigation: NavigationItem[] = [
  {
    title: "Communications",
    icon: MessageSquare,
    items: [
      { title: "Send Messages", url: "/communications/send" },
      { title: "Rent Reminders", url: "/communications/reminders" },
      { title: "Templates", url: "/communications/templates" },
    ],
  },
  {
    title: "Maintenance",
    icon: Wrench,
    items: [
      { title: "Requests", url: "/maintenance/requests" },
      { title: "Create Request", url: "/maintenance/create" },
      { title: "Scheduled", url: "/maintenance/scheduled" },
    ],
  },
];

// System items
const systemNavigation: NavigationItem[] = [
  {
    title: "Access Control",
    url: "/access-control",
    icon: Shield,
  },
  {
    title: "Activity Log",
    url: "/activity-log",
    icon: HistoryIcon,
  },
  {
    title: "Settings",
    url: "/settings",
    icon: Settings,
  },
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
      <SidebarHeader className="border-b border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              asChild
              className="data-[state=open]:bg-sidebar-accent"
            >
              <Link href="/" className="flex items-center gap-3 px-3 py-2">
                <div className="flex aspect-square size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
                  <Building2 className="size-4" />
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

      <SidebarContent className="gap-0 overflow-x-hidden">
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
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent"
            >
              <div className="flex items-center gap-3">
                <div className="flex aspect-square size-8 items-center justify-center rounded-md bg-sidebar-accent text-sidebar-accent-foreground">
                  <User className="size-4" />
                </div>
                <div className="flex flex-col items-start text-sm">
                  <span className="font-medium text-sidebar-foreground">
                    gerkim62
                  </span>
                  <span className="text-xs text-sidebar-foreground/70">
                    Administrator
                  </span>
                </div>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
