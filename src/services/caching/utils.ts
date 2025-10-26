import "server-only";

import { Prisma } from "@prisma/client";
import { revalidateTag, cacheTag, updateTag } from "next/cache";
import { GLOBAL_CACHE_TAG } from "./constants";

type ModelName = keyof typeof Prisma.ModelName;

/**
 * Cache tag patterns used in the application:
 * - Global: "cache" - invalidates ALL cache entries
 * - Global + Org: "cache:ORG_123" - invalidates all cache for an organization
 * - Global + Org + Model: "cache:ORG_123:Unit" - invalidates all Units for an org
 * - Global + Model + ID: "cache:ORG_123:Unit:456" - invalidates a specific entity by ID
 */
type CacheTag =
  | typeof GLOBAL_CACHE_TAG // "cache" - global tag
  | `${typeof GLOBAL_CACHE_TAG}:ORG_${string}` // "cache:ORG_123" - org-scoped
  | `${typeof GLOBAL_CACHE_TAG}:ORG_${string}:${ModelName}` // "cache:ORG_123:Unit" - org + model
  | `${typeof GLOBAL_CACHE_TAG}:ORG_${string}:${ModelName}:${number}`; // "cache:Unit:456" - model + id

type CachingFnArgs = {
  orgId: string | null;
  model: ModelName;
  id?: number;
};

type PurgeCacheInput =
  | (CachingFnArgs & { mode: "swr" | "immediate" })
  | (CachingFnArgs & { mode: "swr" | "immediate" })[];

function getCacheTags({
  model,
  id,
  includeGlobalTag = true,
  includeOrgTag = true,
  includeModelTag = true,
  orgId,
}: CachingFnArgs & {
  includeGlobalTag: boolean;
  includeOrgTag: boolean;
  includeModelTag: boolean;
}): CacheTag[] {
  const tags: CacheTag[] = [];
  //global tag is already global accross all organization
  if (includeGlobalTag) tags.push(GLOBAL_CACHE_TAG);

  //make it possible to revalidate for only specific org by adding org Id
  if (includeOrgTag) tags.push(`${GLOBAL_CACHE_TAG}:ORG_${orgId || "NO_ORG"}`);

  //make it possible to revalidate for only specific model in org by adding model name
  if (includeModelTag)
    tags.push(`${GLOBAL_CACHE_TAG}:ORG_${orgId || "NO_ORG"}:${model}`);

  //revalidate for specific one entity by id
  if (id)
    tags.push(`${GLOBAL_CACHE_TAG}:ORG_${orgId || "NO_ORG"}:${model}:${id}`);

  return tags;
}

function purgeCache(input: PurgeCacheInput) {
  const argsArray = Array.isArray(input) ? input : [input];
  const purgedTags = new Set<CacheTag>();

  console.log(`CACHING: Tags purge requested for`, argsArray);
  for (const { model, id, orgId, mode } of argsArray) {
    const tags = getCacheTags({
      model,
      id,
      includeGlobalTag: false,
      includeOrgTag: false,
      includeModelTag: true,
      orgId,
    });

    tags.forEach((tag) => {
      if (purgedTags.has(tag)) return; //skip if already purged
      if (mode === "swr") {
        revalidateTag(tag, "max");
      } else if (mode === "immediate") {
        updateTag(tag);
      }
      purgedTags.add(tag);
    });
  }

  console.log(
    `CACHING: Tags purge done.`,
    purgedTags.size,
    "following tags purged:"
  );
  console.log([...purgedTags].join(", "));
}

function enrollToCaching(inputs: CachingFnArgs[] | CachingFnArgs) {
  const tags = (Array.isArray(inputs) ? inputs : [inputs]).flatMap(({ model, id, orgId }) =>
    getCacheTags({
      model,
      id,
      includeGlobalTag: true,
      includeOrgTag: true,
    includeModelTag: true,
    orgId,
  }));

  const uniqueTags = Array.from(new Set(tags));

  console.log(`CACHING: Tags enroll requested.`, uniqueTags);
  cacheTag(...uniqueTags);
  console.log(`CACHING: Tags enroll done.`, uniqueTags.length, "tags enrolled");
}

function purgeGlobalCache() {
  revalidateTag(GLOBAL_CACHE_TAG, "max");
  console.log("CACHING: Global cache purge requested, done", GLOBAL_CACHE_TAG);
}

function purgeOrgCache(orgId: string) {
  revalidateTag(`${GLOBAL_CACHE_TAG}:ORG_${orgId}`, "max");
  console.log(
    "CACHING: Org cache purge requested, done",
    `${GLOBAL_CACHE_TAG}:ORG_${orgId}`
  );
}

export { purgeCache, enrollToCaching, purgeGlobalCache, purgeOrgCache };
