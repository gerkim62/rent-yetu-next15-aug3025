import { getServerSession } from "@/lib/cached-auth-fns";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/prisma.gen/client";
import { ActivityCreateInput } from "@/prisma.gen/models";

export async function logActivity(
  payload: Omit<ActivityCreateInput, "userId" | "user">
) {
  const session = await getServerSession();
  
  return await prisma.activity.create({
    data: {
      ...payload,
      userId: session?.user.id || Prisma.skip,
    },
  });
}
