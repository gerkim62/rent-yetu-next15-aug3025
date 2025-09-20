import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon?: LucideIcon;
  iconClassName?: string;
  valueClassName?: string;
}

export function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconClassName = "h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground",
  valueClassName = "text-lg sm:text-2xl font-bold",
}: StatCardProps) {
  return (
    <Card className="h-full gap-4 py-4 sm:gap-6 sm:py-6">
      <CardHeader className="pb-1 sm:pb-2">
        <CardTitle className="truncate text-xs font-medium sm:text-sm">
          {title}
        </CardTitle>
        {Icon && (
          <CardAction>
            <Icon className={iconClassName} />
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="px-4 sm:px-6">
        <div className={valueClassName}>{value}</div>
        {description && (
          <p className="mt-1 hidden text-xs text-muted-foreground sm:block">
            {description}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
