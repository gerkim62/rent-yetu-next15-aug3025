"use server";

import actionClient from "@/lib/safe-action";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { z } from "zod";

const revokeSessionSchema = z.object({
  sessionId: z.string().min(1, "Session ID is required"),
});

export const revokeSession = actionClient
  .inputSchema(revokeSessionSchema)
  .action(async ({ parsedInput }) => {
    try {
      const currentSession = await auth.api.getSession({
        headers: await headers(),
      });

      if (!currentSession) {
        return {
          success: false,
          message: "No active session found",
          logged: false,
        } as const;
      }

      // Prevent revoking the current session using this action
      if (currentSession.session.id === parsedInput.sessionId) {
        return {
          success: false,
          message:
            "Cannot revoke the current session. Please use sign out instead.",
          logged: false,
        } as const;
      }

      await auth.api.revokeSession({
        body: {
          token: parsedInput.sessionId,
        },
        headers: await headers(),
      });

      return {
        success: true,
        message: "Session revoked successfully",
        payload: null,
        pagination: false,
        logged: false,
      } as const;
    } catch (error) {
      return {
        success: false,
        message:
          error instanceof Error ? error.message : "Failed to revoke session",
        logged: false,
      } as const;
    }
  });
