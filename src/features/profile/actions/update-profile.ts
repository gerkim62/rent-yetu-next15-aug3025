"use server";

import { auth } from "@/lib/auth";
import actionClient from "@/lib/safe-action";
import { authenticate } from "@/lib/safe-action/middlewares";
import { headers } from "next/headers";
import { updateProfileSchema } from "../schemas/update-profile";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { diffObjects } from "@/lib/diff";
import { APIError } from "better-auth/api";

export const updateProfile = actionClient
  .inputSchema(updateProfileSchema)
  .use(authenticate)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.session?.user) {
      return {
        success: false,
        message: "You must be logged in to update your profile",
        logged: false,
      } as const;
    }

    try {
      const headersList = await headers();
      
      const currentName = ctx.session.user.name;
      const userId = ctx.session.user.id;

      // Update user using better-auth's updateUser API
      const result = await auth.api.updateUser({
        body: {
          name: parsedInput.name,
        },
        headers: headersList,
      });

      if (!result) {
        return {
          success: false,
          message: "Failed to update profile",
          logged: false,
        } as const;
      }

      const before = { name: currentName };
      const afterData = { name: parsedInput.name };
      const diffText = diffObjects(before, afterData) || "no changes";

      after(async () => {
        await logActivity({
          action: `Update User '${currentName}' — ${diffText}`,
          status: "SUCCEEDED",
          entityType: "User",
          entityId: userId,
          metadata: { before, after: afterData },
          // Profile updates are user-level, not organization-level
          organizationId: null,
          userId: userId,
        });
      });

      return {
        success: true,
        message: "Profile updated successfully",
        logged: true,
        payload: result,
        pagination: false,
      } as const;
    } catch (error) {
      console.error("Error updating profile:", error);
      return {
        success: false,
        message: error instanceof APIError ? error.message : "An unexpected error occurred",
        logged: false,
      } as const;
    }
  });
