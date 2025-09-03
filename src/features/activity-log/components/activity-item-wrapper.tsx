"use client";

import { ActivityItem } from "@/features/activity-log/components/activity-item";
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
  return <ActivityItem activity={activity} />;
}
