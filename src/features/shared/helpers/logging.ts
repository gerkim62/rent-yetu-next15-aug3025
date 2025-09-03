import { getActiveMember } from "@/lib/cached-auth-fns";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/prisma.gen/client";
import { ActivityCreateInput } from "@/prisma.gen/models";

export async function logActivity(
  payload: Omit<
    ActivityCreateInput,
    "userId" | "user" | "organizationId" | "organization"
  >
) {
  const session = await getActiveMember();

  return await prisma.activity.create({
    data: {
      ...payload,
      userId: session?.user.id || Prisma.skip,
      organizationId: session?.organizationId || Prisma.skip,
    },
  });
}
