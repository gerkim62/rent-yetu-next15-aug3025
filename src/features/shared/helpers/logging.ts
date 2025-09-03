import { prisma } from "@/lib/prisma";
import { ActivityCreateInput } from "@/prisma.gen/models";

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

  const { organizationId, ...data } = payload;

  // if (organizationId) {
  //   data.organization = {
  //     connect: { id: organizationId },
  //   };
  // }

  const activity = await prisma.activity.create({
    data,
  });

  console.log("activity log saved", activity);

  return activity;
}
