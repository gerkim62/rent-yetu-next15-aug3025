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
    className: "bg-muted text-muted-foreground hover:bg-muted/80",
  },
  IN_PROGRESS: {
    label: "In Progress",
    className: "bg-primary/10 text-primary hover:bg-primary/20",
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-accent/10 text-accent hover:bg-accent/20",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-destructive/10 text-destructive hover:bg-destructive/20",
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
