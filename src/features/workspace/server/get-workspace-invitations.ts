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
    authorize(
      {
        workspace: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .inputSchema(getWorkspaceInvitationsSchema)
  .action(async ({ parsedInput, ctx }) => {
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
      after(async () => {
        await logActivity({
          action: "Failed to retrieve workspace invitations list",
          status: "FAILED",
          entityType: "Invitation",
          metadata: {
            input: parsedInput,
            error: error instanceof Error ? error.message : String(error),
          },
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
