import "server-only";

import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function getProfile() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return null;
  }

  // Use Better Auth's internal adapter to fetch all sessions for this user
  // This is the recommended approach instead of querying Prisma directly
  const allSessions = await auth.api.listSessions({
    headers: await headers(),
  });

  return {
    user: session.user,
    currentSessionId: session.session.id,
    sessions: allSessions,
  };
}
