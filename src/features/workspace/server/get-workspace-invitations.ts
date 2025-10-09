"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { z } from "zod";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";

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
      const organizationId =ctx.organization.organizationId;

      const invitations = await prisma.invitation.findMany({
        where: {
          organizationId,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      return {
        success: true,
        message: "Workspace invitations retrieved successfully",
        logged: false,
        payload: invitations || [],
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
