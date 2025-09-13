import { staticRoute } from "./factory";
import { BreadcrumbConfig } from "@/types/breadcrumbs";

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
    subRoutes: [
      staticRoute({
        pathSegment: "initial-workspace",
        displayName: "Name your Workspace",
      }),
    ],
  }),
  // Main application area (mirrors /(app) segments)
  staticRoute({
    pathSegment: "properties",
    displayName: "Properties",
    // placeholder for future nested dynamic routes
    subRoutes: [
      // example for future: dynamicRoute({ pathSegment: ":propertyId", resolveDisplayName: id => `Property ${id}` })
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
    pathSegment: "payments",
    displayName: "Payments",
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
    pathSegment: "settings",
    displayName: "Settings",
  }),
];

export default breadcrumbConfig;
