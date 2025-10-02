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
import { formatDate } from "@/lib/format";
import { MapPin, Monitor, Smartphone } from "lucide-react";

interface Session {
  id: string;
  expiresAt: Date;
  createdAt: Date;
  ipAddress?: string | null | undefined;
  userAgent?: string | null | undefined;
}

interface ActiveSessionsProps {
  sessions: Session[];
  currentSessionId: string;
}

function parseUserAgent(userAgent: string | null): {
  device: "desktop" | "mobile";
  browser: string;
  os: string;
} {
  if (!userAgent) {
    return { device: "desktop", browser: "Unknown", os: "Unknown" };
  }

  const isMobile = /Mobile|Android|iPhone|iPad/i.test(userAgent);

  let browser = "Unknown Browser";
  if (userAgent.includes("Chrome")) browser = "Chrome";
  else if (userAgent.includes("Firefox")) browser = "Firefox";
  else if (userAgent.includes("Safari")) browser = "Safari";
  else if (userAgent.includes("Edge")) browser = "Edge";

  let os = "Unknown OS";
  if (userAgent.includes("Windows")) os = "Windows";
  else if (userAgent.includes("Mac")) os = "macOS";
  else if (userAgent.includes("Linux")) os = "Linux";
  else if (userAgent.includes("Android")) os = "Android";
  else if (userAgent.includes("iOS") || userAgent.includes("iPhone"))
    os = "iOS";

  return {
    device: isMobile ? "mobile" : "desktop",
    browser,
    os,
  };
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
        <div className="flex items-center justify-between">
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
            const { device, browser, os } = parseUserAgent(
              session.userAgent || null
            );
            const Icon = device === "mobile" ? Smartphone : Monitor;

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
                    {session.ipAddress && (
                      <div className="flex items-center gap-1">
                        <MapPin className="size-3" />
                        <span>{session.ipAddress}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <span>Last active: {formatDate(session.createdAt)}</span>
                    </div>
                  </div>
                </div>
                {!isCurrent && <RevokeSessionButton sessionId={session.id} />}
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
