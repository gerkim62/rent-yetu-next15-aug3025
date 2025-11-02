import { staticRoute, dynamicRoute } from "./factory";
import { BreadcrumbConfig } from "@/types/breadcrumbs";
import { getPropertyName } from "@/features/properties/actions/get-property-name";
import { getUnitName } from "@/features/units/actions/get-unit-name";
import { getExtraChargeName } from "@/features/extra-charges/actions/get-extra-charge-name";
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

// Client-safe function to resolve unit name for breadcrumbs
async function resolveUnitName(unitId: string): Promise<string> {
  try {
    const result = await getUnitName({ id: parseInt(unitId) });
    const readableResult = getReadableActionResult(result);
    if (readableResult.success && typeof readableResult.data === "string") {
      return readableResult.data;
    }
    throw new Error(readableResult.message || "Failed to fetch unit name");
  } catch (error) {
    console.error("Failed to resolve unit name:", error);
    return `Unit ...`;
  }
}

// Client-safe function to resolve extra charge name for breadcrumbs
async function resolveExtraChargeName(chargeId: string): Promise<string> {
  try {
    const result = await getExtraChargeName({ id: parseInt(chargeId) });
    const readableResult = getReadableActionResult(result);
    if (readableResult.success && typeof readableResult.data === "string") {
      return readableResult.data;
    }
    throw new Error(
      readableResult.message || "Failed to fetch extra charge name"
    );
  } catch (error) {
    console.error("Failed to resolve extra charge name:", error);
    return `Charge ...`;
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
    pathSegment: "extra-charges",
    displayName: "Extra Charges",
    subRoutes: [
      staticRoute({
        pathSegment: "catalog",
        displayName: "Catalog",
      }),
      staticRoute({
        pathSegment: "by-unit",
        displayName: "By Unit",
        subRoutes: [
          dynamicRoute({
            pathSegment: ":unitId",
            resolveDisplayName: resolveUnitName,
          }),
        ],
      }),
      staticRoute({
        pathSegment: "by-charge",
        displayName: "By Charge",
        subRoutes: [
          dynamicRoute({
            pathSegment: ":chargeId",
            resolveDisplayName: resolveExtraChargeName,
          }),
        ],
      }),
      staticRoute({
        pathSegment: "payments",
        displayName: "Payments",
      }),
    ],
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
