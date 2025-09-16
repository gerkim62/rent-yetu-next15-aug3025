import breadcrumbConfig from "@/lib/breadcrumbs/config";
import {
  BreadcrumbConfig,
  BreadcrumbRoute,
  ResolvedBreadcrumb,
} from "@/types/breadcrumbs";

async function resolveBreadcrumbs(
  pathname: string,
  config: BreadcrumbConfig = breadcrumbConfig
): Promise<ResolvedBreadcrumb[]> {
  console.log("Resolving breadcrumbs for pathname:", pathname);
  console.log("Using config:", config);
  const segments = pathname.split("/").filter(Boolean); // remove empty strings

  const breadcrumbPromises: Promise<ResolvedBreadcrumb>[] = [];
  let currentPath = "";
  let currentConfig: BreadcrumbConfig | undefined = config;

  for (const segment of segments) {
    if (!currentConfig) break;

    const match: BreadcrumbRoute | undefined = currentConfig.find((route) => {
      if (route.type === "static") {
        return route.pathSegment === segment;
      } else {
        // Dynamic route matches any segment
        return true;
      }
    });

    if (!match) break;

    currentPath += `/${segment}`;
    const finalPath = currentPath; // Capture current value for closure

    // Create a promise for each breadcrumb that will resolve immediately or after resolveDisplayName
    const breadcrumbPromise: Promise<ResolvedBreadcrumb> =
      (async (): Promise<ResolvedBreadcrumb> => {
        let label: string;

        if ("displayName" in match && typeof match.displayName === "string") {
          label = match.displayName;
        } else if ("resolveDisplayName" in match) {
          label = await match.resolveDisplayName(segment);
        } else {
          label = segment;
        }

        return {
          label,
          // @ts-expect-error since we have constructed the Route dynamically, it will be typed as string but we know it's a Route
          path: finalPath,
        };
      })();

    breadcrumbPromises.push(breadcrumbPromise);
    currentConfig = match.subRoutes;
  }

  // Await all promises at once
  return Promise.all(breadcrumbPromises);
}

export { resolveBreadcrumbs };

