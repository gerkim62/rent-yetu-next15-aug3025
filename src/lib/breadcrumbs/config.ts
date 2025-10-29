import { staticRoute, dynamicRoute } from "./factory";
import { BreadcrumbConfig } from "@/types/breadcrumbs";
import { getPropertyName } from "@/features/properties/actions/get-property-name";
import { getReadableActionResult } from "@/lib/safe-action";

// Client-safe function to resolve property name for breadcrumbs
async function resolvePropertyName(propertyId: string): Promise<string> {
  try {
    const result = await getPropertyName({ id: parseInt(propertyId) });
    const readableResult = getReadableActionResult(result);
    if (readableResult.success && typeof readableResult.data === "string") {
      return readableResult.data;
    }
    throw new Error(readableResult.message || "Failed to fetch property name");
  } catch (error) {
    console.error("Failed to resolve property name:", error);
    return `Property ...`;
  }
}

// Breadcrumb configuration for application routes under / (root) and /(app)
// Assumptions (no dynamic id folders present yet):
// - Primary sections: properties, units, tenants, payments, activity-log, expenses, settings
// - Auth & onboarding kept minimal (single page each, plus nested initial-workspace)
// - Future dynamic segments (e.g., :propertyId) can be added by inserting a dynamicRoute

const breadcrumbConfig: BreadcrumbConfig = [
  // Auth & onboarding flows
  staticRoute({
    pathSegment: "auth",
    displayName: "Sign In",
  }),
  staticRoute({
    pathSegment: "onboarding",
    displayName: "Onboarding",
  }),
  // Main application area (mirrors /(app) segments)
  staticRoute({
    pathSegment: "dashboard",
    displayName: "Dashboard",
  }),
  staticRoute({
    pathSegment: "home",
    displayName: "Home",
  }),
  staticRoute({
    pathSegment: "properties",
    displayName: "Properties",
    subRoutes: [
      dynamicRoute({
        pathSegment: ":propertyId",
        resolveDisplayName: resolvePropertyName,
      }),
    ],
  }),
  staticRoute({
    pathSegment: "units",
    displayName: "Units",
  }),
  staticRoute({
    pathSegment: "tenants",
    displayName: "Tenants",
  }),
  staticRoute({
    pathSegment: "removed-tenants",
    displayName: "Removed Tenants",
  }),
  staticRoute({
    pathSegment: "rent",
    displayName: "Rent",
  }),
  staticRoute({
    pathSegment: "payments",
    displayName: "Payments",
  }),
  staticRoute({
    pathSegment: "subscription",
    displayName: "Subscription",
  }),
  staticRoute({
    pathSegment: "discounts",
    displayName: "Discounts",
  }),
  staticRoute({
    pathSegment: "activity-log",
    displayName: "Activity Log",
  }),
  staticRoute({
    pathSegment: "expenses",
    displayName: "Expenses",
  }),
  staticRoute({
    pathSegment: "maintenance-requests",
    displayName: "Maintenance Requests",
  }),
  staticRoute({
    pathSegment: "documents",
    displayName: "Documents",
  }),
  staticRoute({
    pathSegment: "checklist",
    displayName: "Checklist",
  }),
  staticRoute({
    pathSegment: "sms",
    displayName: "Messages",
    subRoutes: [
      staticRoute({
        pathSegment: "settings",
        displayName: "Settings",
      }),
    ],
  }),
  staticRoute({
    pathSegment: "profile",
    displayName: "Profile",
  }),
  staticRoute({
    pathSegment: "settings",
    displayName: "Settings",
  }),
  staticRoute({
    pathSegment: "access-control",
    displayName: "Access Control",
  }),
  staticRoute({
    pathSegment: "seed",
    displayName: "Seed Data",
  }),
  staticRoute({
    pathSegment: "switch-workspace",
    displayName: "Switch Workspace",
  }),
];

export default breadcrumbConfig;
