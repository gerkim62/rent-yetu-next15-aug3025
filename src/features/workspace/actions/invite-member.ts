"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { auth } from "@/lib/auth";
import { inviteMemberSchema } from "../schemas";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { headers } from "next/headers";

export const inviteMember = actionClient
  .use(
    authorize({
      workspace: ["manage"],
    })
  )
  .inputSchema(inviteMemberSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to invite member without permission",
          status: "UNAUTHORIZED",
          entityType: "Invitation",
          metadata: parsedInput,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      return {
        success: false,
        message: "You do not have permission to invite members",
        logged: true,
      } as const;
    }

    try {
      const headersList = await headers();
      const result = await auth.api.createInvitation({
        body: {
          email: parsedInput.email,
          role: parsedInput.role,
          organizationId:
            parsedInput.organizationId || ctx.organization.organizationId,
        },
        headers: headersList,
      });

      after(async () => {
        await logActivity({
          action: `Invited ${parsedInput.email} as ${
            Array.isArray(parsedInput.role)
              ? parsedInput.role.join(", ")
              : parsedInput.role
          }`,
          status: "SUCCEEDED",
          entityType: "Invitation",
          metadata: parsedInput,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      return {
        success: true,
        message: `Invitation sent to ${parsedInput.email}`,
        logged: true,
        payload: result,
        pagination: false,
      } as const;
    } catch (error) {
      after(async () => {
        await logActivity({
          action: `Failed to send invitation to ${
            parsedInput.email
          } for roles: ${
            Array.isArray(parsedInput.role)
              ? parsedInput.role.join(", ")
              : parsedInput.role
          }`,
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
      } as const;
    }
  });
