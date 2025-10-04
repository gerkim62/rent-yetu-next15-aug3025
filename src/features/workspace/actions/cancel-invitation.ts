"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { auth } from "@/lib/auth";
import { cancelInvitationSchema } from "../schemas";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";

export const cancelInvitation = actionClient
  .use(
    authorize({
      workspace: ["manage"],
    })
  )
  .inputSchema(cancelInvitationSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: `Attempted to cancel invitation (ID: ${parsedInput.invitationId}) without permission`,
          status: "UNAUTHORIZED",
          entityType: "Invitation",
          metadata: parsedInput,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      return {
        success: false,
        message: "You do not have permission to cancel invitations",
        logged: true,
      } as const;
    }

    try {
      // Fetch invitation details before cancelling, ensuring it belongs to the organization
      const invitation = await prisma.invitation.findFirst({
        where: {
          id: parsedInput.invitationId,
          organizationId: ctx.organization.organizationId,
        },
        select: {
          email: true,
          role: true,
        },
      });

      const headersList = await headers();
      const result = await auth.api.cancelInvitation({
        body: {
          invitationId: parsedInput.invitationId,
        },
        headers: headersList,
      });

      after(async () => {
        await logActivity({
          action: invitation
            ? `Cancelled invitation for '${invitation.email}' (role: ${invitation.role}) (#${parsedInput.invitationId})`
            : `Cancelled invitation (#${parsedInput.invitationId})`,
          status: "SUCCEEDED",
          entityType: "Invitation",
          metadata: parsedInput,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      return {
        success: true,
        message: "Invitation cancelled successfully",
        logged: true,
        payload: result,
        pagination: false,
      } as const;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      after(async () => {
        await logActivity({
          action: `Failed to cancel invitation (#${parsedInput.invitationId}): ${errorMessage}`,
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
      } as const;
    }
  });
