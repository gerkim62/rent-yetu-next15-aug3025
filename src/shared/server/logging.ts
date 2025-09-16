import "server-only";

import { prisma } from "@/lib/prisma";
import { Prisma } from "@/prisma.gen/client";
import { ActivityCreateInput } from "@/prisma.gen/models";
import { after } from "next/server";
import { purgeCache } from "@/services/caching/utils";

export async function logActivity(
  payload: Omit<
    ActivityCreateInput,
    "user" | "organization" | "userId" | "organizationId"
  > & {
    userId: string | null;
    organizationId: string | null;
  }
) {
  console.log("saving activity log", payload);

  if (!payload.metadata) {
    console.warn(
      "No metadata provided for activity log. all activities logged must specify metadata that is non-null",
      payload
    );
  }

  const { userId, organizationId, metadata, ...rest } = payload;

  // Build a properly typed ActivityCreateInput using conditional spreads
  const data: ActivityCreateInput = {
    ...rest,
    metadata: metadata ? metadata : Prisma.skip,
    ...(userId ? { user: { connect: { id: userId } } } : {}),
    ...(organizationId && organizationId.trim()
      ? { organization: { connect: { id: organizationId } } }
      : {}),
  };

  const activity = await prisma.activity.create({ data });

  console.log("activity log saved", activity);
  after(() => {
    purgeCache({
      model: "Activity",
      id: activity.id,
      orgId: activity.organizationId,
    });
  });

  return activity;
}
