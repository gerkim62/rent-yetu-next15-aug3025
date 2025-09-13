import { isValidPrismaId } from "@/lib/zod";
import { capitalizeFirstLetter } from "better-auth";
import { conditionalRoute, dynamicRoute, staticRoute } from "./factory";
import { BreadcrumbConfig } from "@/types/breadcrumbs";

const breadcrumbConfig: BreadcrumbConfig = [
  staticRoute({
    pathSegment: "products",
    displayName: "Products",
    subRoutes: [
      conditionalRoute({
        pathSegment: "*segment",
        matchType: (segment) =>
          isValidPrismaId(segment) ? "static" : "dynamic",
        displayName: (segment) =>
          isValidPrismaId(segment)
            ? `Product ${segment}`
            : `${capitalizeFirstLetter(segment)} Product`,
      }),
    ],
  }),
  staticRoute({
    pathSegment: "pos",
    displayName: "Point of Sale",
    subRoutes: [],
  }),
  staticRoute({
    pathSegment: "employees",
    displayName: "Employees",
    subRoutes: [
      dynamicRoute({
        pathSegment: ":employeeId",
        resolveDisplayName: (segment) => {
          return `Employee ${segment}`;
        },
      }),
    ],
  }),
  staticRoute({
    pathSegment: "notifications",
    displayName: "My Notifications",
  }),
  staticRoute({
    pathSegment: "debts",
    displayName: "Debts & Payments",
  }),
  staticRoute({
    pathSegment: "register-store",
    displayName: "Register Your Store",
  }),
  staticRoute({
    pathSegment: "access-control",
    displayName: "Access Control",
  }),
];

export default breadcrumbConfig;