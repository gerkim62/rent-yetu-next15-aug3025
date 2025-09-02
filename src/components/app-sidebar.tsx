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
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

// Define types for navigation items
interface NavigationItem {
  title: string;
  url?: string;
  icon: React.ComponentType<{ className?: string }>;
  items?: NavigationSubItem[];
}

interface NavigationSubItem {
  title: string;
  url: string;
  icon: React.ComponentType<{ className?: string }>;
}

// Define navigation items with nesting support
const navigationItems: NavigationItem[] = [
  {
    title: "Dashboard",
    url: "/",
    icon: Home,
  },
  {
    title: "Properties",
    icon: Building2,
    items: [
      {
        title: "View Properties",
        url: "/properties",
        icon: Building2,
      },
      {
        title: "Add Property",
        url: "/properties/add",
        icon: Plus,
      },
      {
        title: "Manage Units",
        url: "/properties/units",
        icon: Home,
      },
    ],
  },
  {
    title: "Tenants",
    icon: Users,
    items: [
      {
        title: "All Tenants",
        url: "/tenants",
        icon: Users,
      },
      {
        title: "Add Tenant",
        url: "/tenants/add",
        icon: UserPlus,
      },
      {
        title: "Shift Tenant",
        url: "/tenants/shift",
        icon: Users,
      },
    ],
  },
  {
    title: "Communications",
    icon: MessageSquare,
    items: [
      {
        title: "Send SMS",
        url: "/communications/sms",
        icon: Smartphone,
      },
      {
        title: "Rent Reminders",
        url: "/communications/rent-reminders",
        icon: AlertCircle,
      },
      {
        title: "Custom Messages",
        url: "/communications/custom",
        icon: Send,
      },
    ],
  },
  {
    title: "Invoices",
    icon: FileText,
    items: [
      {
        title: "All Invoices",
        url: "/invoices",
        icon: FileText,
      },
      {
        title: "Generate Invoice",
        url: "/invoices/generate",
        icon: Plus,
      },
      {
        title: "Bulk Invoicing",
        url: "/invoices/bulk",
        icon: Receipt,
      },
      {
        title: "Download Invoices",
        url: "/invoices/download",
        icon: FileDown,
      },
    ],
  },
  {
    title: "Maintenance",
    icon: Wrench,
    items: [
      {
        title: "Requests",
        url: "/maintenance/requests",
        icon: Wrench,
      },
      {
        title: "Create Request",
        url: "/maintenance/create",
        icon: Plus,
      },
      {
        title: "Property Maintenance",
        url: "/maintenance/property",
        icon: Building2,
      },
      {
        title: "Unit Maintenance",
        url: "/maintenance/unit",
        icon: Home,
      },
    ],
  },
  {
    title: "Payments",
    icon: CreditCard,
    items: [
      {
        title: "All Payments",
        url: "/payments",
        icon: CreditCard,
      },
      {
        title: "Record Payment",
        url: "/payments/record",
        icon: Plus,
      },
      {
        title: "Bulk Payments",
        url: "/payments/bulk",
        icon: DollarSign,
      },
      {
        title: "Arrears",
        url: "/payments/arrears",
        icon: AlertCircle,
      },
      {
        title: "Advance Payments",
        url: "/payments/advance",
        icon: TrendingUp,
      },
    ],
  },
  {
    title: "Expenses",
    icon: Receipt,
    items: [
      {
        title: "All Expenses",
        url: "/expenses",
        icon: Receipt,
      },
      {
        title: "Add Expense",
        url: "/expenses/add",
        icon: Plus,
      },
      {
        title: "Recurring Expenses",
        url: "/expenses/recurring",
        icon: Calendar,
      },
    ],
  },
  {
    title: "Reports",
    icon: BarChart3,
    items: [
      {
        title: "Financial Reports",
        url: "/reports/financial",
        icon: DollarSign,
      },
      {
        title: "Property Reports",
        url: "/reports/property",
        icon: Building2,
      },
      {
        title: "Tenant Reports",
        url: "/reports/tenant",
        icon: Users,
      },
    ],
  },
  {
    title: "Access Control",
    url: "/access-control",
    icon: Shield,
  },
  {
    title: "Settings",
    icon: Settings,
    items: [
      {
        title: "SMS Configuration",
        url: "/settings/sms",
        icon: Smartphone,
      },
      {
        title: "Reminder Settings",
        url: "/settings/reminders",
        icon: AlertCircle,
      },
      {
        title: "Notification Preferences",
        url: "/settings/notifications",
        icon: MessageSquare,
      },
      {
        title: "General Settings",
        url: "/settings/general",
        icon: Settings,
      },
    ],
  },
] as const;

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

  return (
    <Sidebar variant="inset" className="border-r mr-2" {...props}>
      <SidebarHeader className="p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              asChild
              className="hover:bg-sidebar-accent"
            >
              <Link href="/">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <Building2 className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">RentYetu</span>
                  <span className="truncate text-xs">Property Management</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarGroupLabel className="px-2 py-2 text-xs font-semibold text-sidebar-foreground/70">
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1">
              {navigationItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  {item.items ? (
                    <Collapsible defaultOpen={isParentActive(item.items)}>
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton
                          tooltip={item.title}
                          className={cn(
                            "w-full justify-start px-3 py-2 text-left font-medium transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                            isParentActive(item.items) &&
                              "bg-sidebar-accent text-sidebar-accent-foreground"
                          )}
                        >
                          {item.icon && <item.icon className="mr-3 h-4 w-4" />}
                          <span className="flex-1">{item.title}</span>
                          <ChevronRight className="ml-auto h-4 w-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <SidebarMenuSub className="ml-4 space-y-1 border-l border-sidebar-border pl-4">
                          {item.items.map((subItem) => (
                            <SidebarMenuSubItem key={subItem.title}>
                              <SidebarMenuSubButton
                                asChild
                                className={cn(
                                  "w-full justify-start px-3 py-2 text-sm transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                                  isActive(subItem.url) &&
                                    "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                                )}
                              >
                                <Link href={subItem.url || "#"}>
                                  {subItem.icon && (
                                    <subItem.icon className="mr-3 h-4 w-4" />
                                  )}
                                  <span>{subItem.title}</span>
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
                        "w-full justify-start px-3 py-2 text-left font-medium transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                        isActive(item.url) &&
                          "bg-sidebar-accent text-sidebar-accent-foreground"
                      )}
                    >
                      <Link href={item.url || "#"}>
                        {item.icon && <item.icon className="mr-3 h-4 w-4" />}
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" className="hover:bg-sidebar-accent">
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-accent text-sidebar-accent-foreground">
                <Users className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">User Name</span>
                <span className="truncate text-xs">user@example.com</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
