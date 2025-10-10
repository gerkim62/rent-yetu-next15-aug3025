"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { z } from "zod";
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
  .action(async ({ ctx }) => {
    try {
      const organizationId = ctx.organization.organizationId;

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
      return {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
        logged: false,
        payload: [],
        pagination: false,
      } as const;
    }
  });
