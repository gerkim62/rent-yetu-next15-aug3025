import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  UserX,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ActivityModel } from "@/prisma.gen/models";
import { useState } from "react";
import { RevokeAccessDialog } from "./revoke-access-dialog";

type ActivityWithUser = ActivityModel & {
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

export function ActivityItem({}: ActivityItemProps) {
  const [showRevokeDialog, setShowRevokeDialog] = useState(false);
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "SUCCEEDED":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "FAILED":
        return <XCircle className="h-4 w-4 text-red-500" />;
      case "UNAUTHORIZED":
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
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

  const formatMetadata = (metadata: any) => {
    if (!metadata) return null;

    try {
      const parsed =
        typeof metadata === "string" ? JSON.parse(metadata) : metadata;

      // Show relevant fields based on entity type
      if (activity.entityType === "Property" && parsed.name) {
        return `Property: ${parsed.name}`;
      }

      // For other cases, show a shortened version
      const keys = Object.keys(parsed).slice(0, 2);
      return keys.map((key) => `${key}: ${parsed[key]}`).join(", ");
    } catch {
      return String(metadata).slice(0, 50) + "...";
    }
  };

=;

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
              <p className="text-gray-600 text-sm">
                {activity.user?.email || "No email"}
              </p>
            </div>

            {/* Action Description */}
            <p className="text-sm text-gray-800 mb-2 break-words">
              {activity.action}
            </p>

            {/* Metadata */}
            {activity.metadata && (
              <p className="text-xs text-gray-500 mb-2 break-all">
                {formatMetadata(activity.metadata)}
              </p>
            )}

            {/* Timestamp and Actions */}
            <div className="flex items-center justify-between mt-3">
              <span className="text-xs text-gray-500">
                {formatDistanceToNow(new Date(activity.createdAt), {
                  addSuffix: true,
                })}
              </span>

              {/* Revoke Access Button (placeholder) */}
              {canRevokeAccess && (
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs h-7"
                  onClick={() => setShowRevokeDialog(true)}
                >
                  <UserX className="h-3 w-3 mr-1" />
                  Revoke Access
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Revoke Access Dialog */}
        {activity.user && (
          <RevokeAccessDialog
            open={showRevokeDialog}
            onOpenChange={setShowRevokeDialog}
            onConfirm={() => {
              onRevokeAccess?.();
              setShowRevokeDialog(false);
            }}
            userName={activity.user.name}
            userEmail={activity.user.email}
          />
        )}
      </CardContent>
    </Card>
  );
}
