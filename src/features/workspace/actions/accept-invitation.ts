"use server";

import actionClient from "@/lib/safe-action";
import { auth } from "@/lib/auth";
import { acceptInvitationSchema } from "../schemas";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { headers } from "next/headers";
import { APIError } from "better-auth/api";

export const acceptInvitation = actionClient
  .inputSchema(acceptInvitationSchema)
  .action(async ({ parsedInput }) => {
    try {
      const headersList = await headers();
      
      // Get invitation details before accepting
      const invitation = await auth.api.getInvitation({
        query: {
          id: parsedInput.invitationId,
        },
        headers: headersList,
      });

      if (!invitation) {
        return {
          success: false,
          message: "Invitation not found or invalid",
          logged: false,
        } as const;
      }

      // Accept the invitation
      const result = await auth.api.acceptInvitation({
        body: {
          invitationId: parsedInput.invitationId,
        },
        headers: headersList,
      });

      // Get current user info for logging
      const session = await auth.api.getSession({
        headers: headersList,
      });

      if (session?.user && result) {
        after(async () => {
          await logActivity({
            action: `Accepted workspace invitation`,
            status: "SUCCEEDED",
            entityType: "WorkspaceInvite",
            entityId: parsedInput.invitationId,
            metadata: {
              invitationId: parsedInput.invitationId,
              organizationName: invitation.organizationName,
              inviterEmail: invitation.inviterEmail,
              userId: session.user.id,
              userEmail: session.user.email,
            },
            organizationId: result.invitation.organizationId,
            userId: session.user.id,
          });
        });
      }

      return {
        success: true,
        message: "Invitation accepted successfully",
        logged: true,
        payload: result,
        pagination: false,
      } as const;
    } catch (error) {
      console.error("Error accepting invitation:", error);
      return {
        success: false,
        message: error instanceof APIError ? error.message : "An unexpected error occurred",
        logged: false,
      } as const;
    }
  });