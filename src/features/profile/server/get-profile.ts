import "server-only";

import { auth } from "@/lib/auth";
import { getHeadersSafely } from "@/lib/cached-auth-fns";
import { UAParser } from "ua-parser-js";

export async function getProfile() {
  const headersList = await getHeadersSafely();

  const session = await auth.api.getSession({
    headers: headersList,
  });

  if (!session) {
    return null;
  }

  // Use Better Auth's internal adapter to fetch all sessions for this user
  // This is the recommended approach instead of querying Prisma directly
  const allSessions = await auth.api.listSessions({
    headers: headersList,
  });

  // Parse user agents on the server side
  const sessionsWithParsedUA = allSessions.map((s) => {
    const parser = new UAParser(s.userAgent || undefined);
    const result = parser.getResult();

    // Determine device type
    const device = result.device.type || "Unknown device";

    // Get browser info
    const browser = result.browser.name
      ? `${result.browser.name}${
          result.browser.version ? ` ${result.browser.version}` : ""
        }`
      : "Unknown Browser";

    // Get OS info
    const os = result.os.name
      ? `${result.os.name}${result.os.version ? ` ${result.os.version}` : ""}`
      : "Unknown OS";

    // Get device model if available
    const deviceModel =
      result.device.vendor && result.device.model
        ? `${result.device.vendor} ${result.device.model}`
        : undefined;

    return {
      id: s.id,
      token: s.token,
      expiresAt: s.expiresAt,
      createdAt: s.createdAt,
      ipAddress: s.ipAddress,
      userAgent: s.userAgent,
      // Parsed user agent info
      device,
      browser,
      os,
      deviceModel,
    };
  });

  return {
    user: session.user,
    currentSessionId: session.session.id,
    sessions: sessionsWithParsedUA,
  };
}
