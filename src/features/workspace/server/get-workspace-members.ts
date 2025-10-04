"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { auth } from "@/lib/auth";
import { z } from "zod";
import { headers } from "next/headers";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";

const getWorkspaceMembersSchema = z.object({
  organizationId: z.string().optional(),
});

export const getWorkspaceMembers = actionClient
  .use(
    authorize({
      workspace: ["read"],
    })
  )
  .inputSchema(getWorkspaceMembersSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: `Attempted to get workspace members (Organization ID: ${
            parsedInput.organizationId || ctx.organization?.organizationId || "unknown"
          }) without permission`,
          status: "UNAUTHORIZED",
          entityType: "Member",
          metadata: parsedInput,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      return {
        success: false,
        message: "You do not have permission to view workspace members",
        logged: true,
        payload: [],
        pagination: false,
      } as const;
    }

    try {
      const headersList = await headers();
      const result = await auth.api.listMembers({
        query: {
          organizationId:
            parsedInput.organizationId || ctx.organization.organizationId,
        },
        headers: headersList,
      });

      return {
        success: true,
        message: "Workspace members retrieved successfully",
        logged: false,
        payload: result.members || [],
        pagination: false,
      } as const;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      after(async () => {
        await logActivity({
          action: `Failed to get workspace members (Organization ID: ${
            parsedInput.organizationId || ctx.organization?.organizationId
          }): ${errorMessage}`,
          status: "FAILED",
          entityType: "Member",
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
