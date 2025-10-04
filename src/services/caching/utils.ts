import "server-only";

import { Prisma } from "@prisma/client";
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
  if (includeOrgTag)
    tags.push(`${GLOBAL_CACHE_TAG}:${model}:ORG_${orgId || "NO_ORG"}`);
  //make it possible to revalidate for only specific model in org by adding model name
  if (includeModelTag) tags.push(`${GLOBAL_CACHE_TAG}:ORG_${orgId || "NO_ORG"}:${model}`);
  //id is already fully unique accross orgs
  if (id) tags.push(`${GLOBAL_CACHE_TAG}:${model}:${id}`);

  return tags;
}

function purgeCache(input: CachingFnArgs | CachingFnArgs[]) {
  const argsArray = Array.isArray(input) ? input : [input];
  const purgedTags = new Set<CacheTag>();

  console.log(`CACHING: Tags purge requested for`, argsArray);
  for (const { model, id, orgId } of argsArray) {
    const tags = getCacheTags({
      model,
      id,
      includeGlobalTag: false,
      includeOrgTag: false,
      includeModelTag: true,
      orgId,
    });

    tags.forEach((tag) => {
      revalidateTag(tag);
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

function enrollToCaching({ model, id, orgId }: CachingFnArgs) {
  const tags = getCacheTags({
    model,
    id,
    includeGlobalTag: true,
    includeOrgTag: true,
    includeModelTag: true,
    orgId,
  });

  console.log(`CACHING: Tags enroll requested.`, tags);
  unstable_cacheTag(...tags);
  console.log(`CACHING: Tags enroll done.`, tags.length, "tags enrolled");
}




function purgeGlobalCache() {
  revalidateTag(GLOBAL_CACHE_TAG);
  console.log("CACHING: Global cache purge requested, done", GLOBAL_CACHE_TAG);
}

export { purgeCache, enrollToCaching, purgeGlobalCache };
