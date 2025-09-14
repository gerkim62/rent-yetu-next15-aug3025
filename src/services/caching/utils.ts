import "server-only";

import { Prisma } from "@/prisma.gen/client";
import { revalidateTag, unstable_cacheTag } from "next/cache";
import { GLOBAL_CACHE_TAG } from "./constants";

type ModelName = keyof typeof Prisma.ModelName;
type CacheTag = `cache${CacheSegments}`;

type CacheSegments = "" | `:${ModelName}` | `:${ModelName}:${string}`;

type CachingFnArgs = {
  orgId: string | null;
  model: ModelName;
  id?: string | number;
};

function getCacheTags({
  model,
  id,
  includeGlobalTag = true,
  orgId,
}: CachingFnArgs & {
  includeGlobalTag: boolean;
}): CacheTag[] {
  const tags: CacheTag[] = [
    //make it possible to revalidate for only specific org by adding org Id
    `${GLOBAL_CACHE_TAG}:${model}:ORG_${orgId || "NO_ORG"}`,
  ];

  //global tag is already global accross all organization
  if (includeGlobalTag) tags.unshift(GLOBAL_CACHE_TAG);

  //id is already fully unique accross orgs
  if (id) tags.push(`${GLOBAL_CACHE_TAG}:${model}:${id}`);

  return tags;
}

function purgeCache(input: CachingFnArgs | CachingFnArgs[]) {
  const argsArray = Array.isArray(input) ? input : [input];

  for (const { model, id, orgId } of argsArray) {
    const tags = getCacheTags({
      model,
      id,
      includeGlobalTag: false,
      orgId,
    });

    tags.forEach(revalidateTag);
    console.log(`CACHING: Requested to purge cache for tags, done`, tags);
  }
}

function enrollToCaching({ model, id, orgId }: CachingFnArgs) {
  const tags = getCacheTags({
    model,
    id,
    includeGlobalTag: true,
    orgId,
  });

  unstable_cacheTag(...tags);
  console.log(`CACHING: Tags enroll requested, done.`, tags);
}

function purgeGlobalCache() {
  revalidateTag(GLOBAL_CACHE_TAG);
  console.log("CACHING: Global cache purge requested, done", GLOBAL_CACHE_TAG);
}

// THIS HAS FAILED TO WORK AS EXPECTED SO DISABLING FOR NOW,
// THROWS:
// Attempted to call a temporary Client Reference from the server but it is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.
// async function cachedFn<T>(
//   _args: CachingFnArgs,
//   fn: () => T | Promise<T>
// ): Promise<T> {
//   "use cache";
//   console.log("our cached fn invoked");
//   enrollToCaching(_args);
//   return await fn();
// }

export { purgeCache, enrollToCaching, purgeGlobalCache };
