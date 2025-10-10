import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { LogoutAllDevicesButton } from "@/features/profile/components/logout-all-devices-button";
import { RevokeSessionButton } from "@/features/profile/components/revoke-session-button";
import { formatDateTime } from "@/lib/format";
import { MapPin, Monitor, Smartphone, Tablet } from "lucide-react";

interface Session {
  id: string;
  token: string;
  expiresAt: Date;
  createdAt: Date;
  ipAddress?: string | null | undefined;
  userAgent?: string | null | undefined;
  // Parsed user agent info from server
  device: string;
  browser: string;
  os: string;
  deviceModel?: string;
}

interface ActiveSessionsProps {
  sessions: Session[];
  currentSessionId: string;
}

export function ActiveSessions({
  sessions,
  currentSessionId,
}: ActiveSessionsProps) {
  const otherSessionsCount = sessions.filter(
    (s) => s.id !== currentSessionId
  ).length;

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center justify-between">
          <div>
            <CardTitle>Active Sessions</CardTitle>
            <CardDescription>
              Devices where you are currently logged in
            </CardDescription>
          </div>
          {otherSessionsCount > 0 && (
            <LogoutAllDevicesButton
              currentSessionId={currentSessionId}
              otherSessionsCount={otherSessionsCount}
            />
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {sessions.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No active sessions found
          </p>
        ) : (
          sessions.map((session) => {
            const isCurrent = session.id === currentSessionId;
            const { device, browser, os, deviceModel } = session;

            // Select appropriate icon based on device type
            const Icon =
              device === "mobile"
                ? Smartphone
                : device === "tablet"
                ? Tablet
                : Monitor;

            return (
              <div
                key={session.id}
                className={`flex items-start gap-3 p-2.5 rounded-lg border ${
                  isCurrent ? "bg-primary/5 border-primary/20" : "bg-muted/30"
                }`}
              >
                <Icon className="size-4 mt-0.5 text-muted-foreground" />
                <div className="flex-1 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium">
                      {browser} on {os}
                    </p>
                    {isCurrent && (
                      <Badge variant="default" className="text-xs">
                        Current
                      </Badge>
                    )}
                  </div>
                  <div className="flex flex-col gap-0.5 text-xs text-muted-foreground">
                    {deviceModel && <span>{deviceModel}</span>}
                    {session.ipAddress && (
                      <div className="flex items-center gap-1">
                        <MapPin className="size-3" />
                        <span>{session.ipAddress}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <span>Since {formatDateTime(session.createdAt)}</span>
                    </div>
                  </div>
                </div>
                {!isCurrent && (
                  <RevokeSessionButton
                    session={{
                      id: session.id,
                      token: session.token,
                    }}
                  />
                )}
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
