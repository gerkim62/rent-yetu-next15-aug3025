"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type MaintenanceStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";

interface StatusBadgeProps {
  status: MaintenanceStatus;
  className?: string;
}

const STATUS_CONFIG = {
  PENDING: {
    label: "Pending",
    className: "bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20",
  },
  IN_PROGRESS: {
    label: "In Progress",
    className: "bg-blue-500/10 text-blue-500 hover:bg-blue-500/20",
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-green-500/10 text-green-500 hover:bg-green-500/20",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-red-500/10 text-red-500 hover:bg-red-500/20",
  },
} as const;

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];

  return (
    <Badge variant="secondary" className={cn(config.className, className)}>
      {config.label}
    </Badge>
  );
}
