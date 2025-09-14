import { Prisma } from "@/prisma.gen/client";
import { revalidateTag } from "next/cache";
import { GLOBAL_CACHE_TAG } from "./constants";


type ModelName = keyof typeof Prisma.ModelName;
type CacheTag = `cache${CacheSegments}`;

type CacheSegments = "" | `:${ModelName}` | `:${ModelName}:${string}`;

function getCacheTags({
  model,
  id,
  withGlobal = true,
}: {
  model: ModelName;
  id?: string | number;
  withGlobal?: boolean;
}): CacheTag[] {
  const tags: CacheTag[] = [`${GLOBAL_CACHE_TAG}:${model}`];

  if (withGlobal) tags.unshift(GLOBAL_CACHE_TAG);

  if (id) tags.push(`${GLOBAL_CACHE_TAG}:${model}:${id}`);

  return tags;
}

function purgeCache({
  model,
  id,
  withGlobal = false,
}: {
  model: ModelName;
  id?: string | number;
  withGlobal?: boolean;
}) {
  const tags = getCacheTags({
    model,
    id,
    withGlobal,
  });
  tags.forEach(revalidateTag);
}

export { purgeCache, getCacheTags };
