"use client";

import { ActivityItem } from "@/features/activity-log/components/activity-item";
import { useRevokeAccess } from "@/features/activity-log/components/revoke-access-provider";
import { ActivityModel } from "@/prisma.gen/models";

type ActivityWithUser = ActivityModel & {
  user: {
    id: string;
    name: string;
    email: string;
    image: string | null;
  } | null;
};

interface ActivityItemWrapperProps {
  activity: ActivityWithUser;
}

export function ActivityItemWrapper({ activity }: ActivityItemWrapperProps) {
  const { handleRevokeAccess } = useRevokeAccess();

  return (
    <ActivityItem activity={activity} onRevokeAccess={handleRevokeAccess} />
  );
}
