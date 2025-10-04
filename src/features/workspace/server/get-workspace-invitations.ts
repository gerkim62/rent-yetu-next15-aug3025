"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { auth } from "@/lib/auth";
import { z } from "zod";
import { headers } from "next/headers";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";

const getWorkspaceInvitationsSchema = z.object({
  organizationId: z.string().optional(),
});

export const getWorkspaceInvitations = actionClient
  .use(
    authorize({
      workspace: ["read"],
    })
  )
  .inputSchema(getWorkspaceInvitationsSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: `Attempted to get workspace invitations (Organization ID: ${
            parsedInput.organizationId || ctx.organization?.organizationId || "unknown"
          }) without permission`,
          status: "UNAUTHORIZED",
          entityType: "Invitation",
          metadata: parsedInput,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      return {
        success: false,
        message: "You do not have permission to view workspace invitations",
        logged: true,
        payload: [],
        pagination: false,
      } as const;
    }

    try {
      const headersList = await headers();
      const result = await auth.api.listInvitations({
        query: {
          organizationId:
            parsedInput.organizationId || ctx.organization.organizationId,
        },
        headers: headersList,
      });

      return {
        success: true,
        message: "Workspace invitations retrieved successfully",
        logged: false,
        payload: result || [],
        pagination: false,
      } as const;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      after(async () => {
        await logActivity({
          action: `Failed to get workspace invitations (Organization ID: ${
            parsedInput.organizationId || ctx.organization?.organizationId
          }): ${errorMessage}`,
          status: "FAILED",
          entityType: "Invitation",
          metadata: parsedInput,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      return {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
        logged: true,
        payload: [],
        pagination: false,
      } as const;
    }
  });
