import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Activity } from "@prisma/client";
import { formatDistanceToNow } from "date-fns";
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  UserX,
  XCircle,
} from "lucide-react";

type ActivityWithUser = Activity & {
  user: {
    id: string;
    name: string;
    email: string;
    image: string | null;
  } | null;
};

interface ActivityItemProps {
  activity: ActivityWithUser;
  currentUserId?: string;
  onRevokeAccess?: () => void;
}

export function ActivityItem({ activity }: ActivityItemProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "SUCCEEDED":
        return <CheckCircle className="h-4 w-4 text-accent" />;
      case "FAILED":
        return <XCircle className="h-4 w-4 text-destructive" />;
      case "UNAUTHORIZED":
        return <AlertTriangle className="h-4 w-4 text-destructive" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "SUCCEEDED":
        return "default" as const;
      case "FAILED":
        return "destructive" as const;
      case "UNAUTHORIZED":
        return "secondary" as const;
      default:
        return "outline" as const;
    }
  };



  return (
    <Card className="mb-4">
      <CardContent className="p-4">
        <div className="flex items-start space-x-4">
          {/* User Avatar */}
          <Avatar className="h-10 w-10 flex-shrink-0">
            <AvatarImage src={activity.user?.image || undefined} />
            <AvatarFallback>
              {activity.user?.name?.slice(0, 2).toUpperCase() || "??"}
            </AvatarFallback>
          </Avatar>

          {/* Activity Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              {getStatusIcon(activity.status)}
              <Badge
                variant={getStatusVariant(activity.status)}
                className="text-xs"
              >
                {activity.status}
              </Badge>
              {activity.entityType && (
                <Badge variant="outline" className="text-xs">
                  {activity.entityType}
                </Badge>
              )}
            </div>

            {/* User Info and Action */}
            <div className="mb-2">
              <p className="font-medium text-sm">
                {activity.user?.name || "Unknown User"}
              </p>
              <p className="text-muted-foreground text-sm">
                {activity.user?.email || "No email"}
              </p>
            </div>

            {/* Action Description */}
            <p className="text-sm text-foreground mb-2 break-words">
              {activity.action}
            </p>

        

            {/* Timestamp and Actions */}
            <div className="flex items-center justify-between mt-3">
              <span className="text-xs text-gray-500">
                {formatDistanceToNow(new Date(activity.createdAt), {
                  addSuffix: true,
                })}
              </span>

              {/* Revoke Access Button (placeholder) */}

              <Button
                variant="outline"
                size="sm"
                className="text-xs h-7"
              >
                <UserX className="h-3 w-3 mr-1" />
                Revoke Access
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
