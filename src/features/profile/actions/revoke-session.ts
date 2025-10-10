"use server";

import { auth } from "@/lib/auth";
import actionClient from "@/lib/safe-action";
import { authenticate } from "@/lib/safe-action/middlewares";
import { headers } from "next/headers";
import { z } from "zod";

const revokeSessionSchema = z.object({
  sessionId: z.string().min(1, "Session ID is required"),
  sessionToken: z.string().min(1, "Session token is required"),
});

export const revokeSession = actionClient
  .inputSchema(revokeSessionSchema)
  .use(authenticate)
  .action(async ({ parsedInput, ctx: {} }) => {
    try {
      console.log("Revoking session:", parsedInput.sessionId);
      const { status } = await auth.api.revokeSession({
        body: {
          token: parsedInput.sessionToken,
        },
        headers: await headers(),
      });

      return {
        success: status,
        message: status
          ? "Session revoked successfully"
          : "Failed to revoke session",
        payload: null,
        pagination: false,
        logged: false,
      } as const;
    } catch (error) {
      console.error("Error revoking session:", error);
      return {
        success: false,
        message: "Failed to revoke session",
        logged: false,
      } as const;
    }
  });
