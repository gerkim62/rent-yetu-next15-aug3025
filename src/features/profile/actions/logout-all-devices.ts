"use server";

import actionClient from "@/lib/safe-action";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { z } from "zod";
import { APIError } from "better-auth/api";

const logoutAllDevicesSchema = z.object({
  currentSessionId: z.string(),
});

export const logoutAllDevices = actionClient
  .inputSchema(logoutAllDevicesSchema)
  .action(async () => {
    try {
      const session = await auth.api.getSession({
        headers: await headers(),
      });

      if (!session) {
        return {
          success: false,
          message: "No active session found",
          logged: false,
        } as const;
      }

      await auth.api.revokeOtherSessions({
        headers: await headers(),
      });

      return {
        success: true,
        message: "Successfully logged out from all other devices",
        payload: null,
        pagination: false,
        logged: false,
      } as const;
    } catch (error) {
      console.error("Error logging out all devices:", error);
      return {
        success: false,
        message: error instanceof APIError ? error.message : "Failed to logout from all devices",
        logged: false,
      } as const;
    }
  });
