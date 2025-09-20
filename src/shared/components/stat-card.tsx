import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon, ChevronDown } from "lucide-react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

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
    <Dialog>
      <Card className="relative h-full gap-3 py-3 sm:gap-6 sm:py-6">
        <DialogTrigger asChild>
          <button
            type="button"
            className="absolute inset-0 sm:hidden z-10 bg-transparent"
            aria-label={`Open ${title} details`}
          />
        </DialogTrigger>

        <CardHeader className="flex items-start justify-between px-4 sm:px-6 pb-1 sm:pb-2">
          <CardTitle className="truncate text-xs font-medium sm:text-sm">
            {title}
          </CardTitle>
          {Icon && <Icon className={iconClassName + " self-start"} />}
        </CardHeader>
        <CardContent className="px-4 sm:px-6 flex-1 flex flex-col justify-end">
          <div
            title={String(value)}
            className={valueClassName + " truncate leading-tight"}
          >
            {value}
          </div>
          {description && (
            <p className="mt-1 hidden text-xs text-muted-foreground sm:block">
              {description}
            </p>
          )}

          {/* Mobile affordance: tap hint */}
          <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground sm:hidden">
            <ChevronDown className="h-3 w-3" />
            <span>Tap for details</span>
          </div>
        </CardContent>
      </Card>

      <DialogContent>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>
          <span className="block mt-2 text-2xl sm:text-3xl font-bold">
            {value}
          </span>
          {description && (
            <span className="block mt-2 text-sm">{description}</span>
          )}
        </DialogDescription>
      </DialogContent>
    </Dialog>
  );
}
