import {
  BreadcrumbConfig,
  ConditionalBreadcrumbEntry,
  ConditionalPathSegment,
  DynamicBreadcrumbEntry,
  DynamicPathSegment,
  MatchType,
  ResolveDisplayName,
  StaticBreadcrumbEntry,
  StaticPathSegment,
} from "@/types/breadcrumbs";

const staticRoute = ({
  pathSegment,
  displayName,
  subRoutes,
}: {
  pathSegment: StaticPathSegment;
  displayName: string;
  subRoutes?: BreadcrumbConfig;
}): StaticBreadcrumbEntry => ({
  type: "static",
  pathSegment,
  displayName,
  subRoutes,
});

const dynamicRoute = ({
  pathSegment,
  resolveDisplayName,
  subRoutes,
}: {
  pathSegment: DynamicPathSegment;
  resolveDisplayName: ResolveDisplayName;
  subRoutes?: BreadcrumbConfig;
}): DynamicBreadcrumbEntry => ({
  type: "dynamic",
  pathSegment,
  resolveDisplayName,
  subRoutes,
});

const conditionalRoute = ({
  pathSegment,
  matchType,
  displayName,
  subRoutes,
}: {
  pathSegment: ConditionalPathSegment;
  matchType: (segment: string) => MatchType;
  displayName: string | ResolveDisplayName;
  subRoutes?: BreadcrumbConfig;
}): ConditionalBreadcrumbEntry => {
  const base = {
    type: "conditional" as const,
    pathSegment,
    matchType,
    subRoutes,
  };
  return typeof displayName === "string"
    ? { ...base, displayName: displayName }
    : { ...base, resolveDisplayName: displayName };
};

export { staticRoute, dynamicRoute, conditionalRoute };