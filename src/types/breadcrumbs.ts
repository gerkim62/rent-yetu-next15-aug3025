// Represents a literal URL path segment like "users" or "posts"
export type StaticPathSegment = string & Exclude<string, `:${string}`>;

// Represents a dynamic URL segment like ":userId"
export type DynamicPathSegment = `:${string}`;
export type ConditionalPathSegment = `*segment`;

// Common base for all breadcrumb route entries
interface BaseBreadcrumbEntry {
  pathSegment: string; // the literal key in the URL, e.g., 'users' or ':userId'
  subRoutes?: BreadcrumbRoute[] | undefined;
}

// ////////////////
export type MatchType = "static" | "dynamic";

// Base interface
interface BaseConditionalEntry extends BaseBreadcrumbEntry {
  type: "conditional";
  matchType: (segment: string) => MatchType;
}

// Static conditional route
interface StaticConditionalEntry extends BaseConditionalEntry {
  resolveDisplayName?: never;
  displayName: string;
}

// Dynamic conditional route
interface DynamicConditionalEntry extends BaseConditionalEntry {
  displayName?: never;
  resolveDisplayName: ResolveDisplayName;
}

// Combined conditional type
export type ConditionalBreadcrumbEntry =
  | StaticConditionalEntry
  | DynamicConditionalEntry;

////////////////////

// A static breadcrumb entry with a fixed name
export interface StaticBreadcrumbEntry extends BaseBreadcrumbEntry {
  pathSegment: StaticPathSegment;
  type: "static";
  displayName: string;
}

export type ResolveDisplayName = (value: string) => Promise<string> | string;

// A dynamic breadcrumb entry with a resolver function for its name
export interface DynamicBreadcrumbEntry extends BaseBreadcrumbEntry {
  pathSegment: DynamicPathSegment;
  type: "dynamic";
  resolveDisplayName: ResolveDisplayName;
}

// Discriminated union for each segment
export type BreadcrumbRoute =
  | StaticBreadcrumbEntry
  | DynamicBreadcrumbEntry
  | ConditionalBreadcrumbEntry;

// The root route config is an array (not an object) for clarity and ordering
export type BreadcrumbConfig = BreadcrumbRoute[];

//resolved breadcrumbs
export type URLPath = `/${string}` &
  (string extends `${string}/` ? never : unknown);
export type ResolvedBreadcrumb = {
  label: string; // the display name of the breadcrumb
  path: URLPath; // the resolved path for the breadcrumb
};