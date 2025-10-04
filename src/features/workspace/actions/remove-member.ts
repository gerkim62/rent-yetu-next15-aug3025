"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { auth } from "@/lib/auth";
import { removeMemberSchema } from "../schemas";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";

export const removeMember = actionClient
  .use(
    authorize({
      workspace: ["manage"],
    })
  )
  .inputSchema(removeMemberSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to remove member without permission",
          status: "UNAUTHORIZED",
          entityType: "Member",
          metadata: parsedInput,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      return {
        success: false,
        message: "You do not have permission to remove members",
        logged: true,
      } as const;
    }

    try {
      // Fetch member details before removing
      const member = await prisma.member.findFirst({
        where: {
          OR: [
            { id: parsedInput.memberIdOrEmail },
            { user: { email: parsedInput.memberIdOrEmail } },
          ],
          organizationId: ctx.organization.organizationId,
        },
        select: {
          user: {
            select: {
              name: true,
              email: true,
            },
          },
          role: true,
        },
      });

      const headersList = await headers();
      const result = await auth.api.removeMember({
        body: {
          memberIdOrEmail: parsedInput.memberIdOrEmail,
          organizationId:
            parsedInput.organizationId || ctx.organization.organizationId,
        },
        headers: headersList,
      });

      after(async () => {
        await logActivity({
          action: member
            ? `Removed ${member.user.name} (${member.user.email}) with role ${member.role} from workspace`
            : `Removed member ${parsedInput.memberIdOrEmail} from workspace`,
          status: "SUCCEEDED",
          entityType: "Member",
          metadata: parsedInput,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      return {
        success: true,
        message: "Member removed successfully",
        logged: true,
        payload: result,
        pagination: false,
      } as const;
    } catch (error) {
      after(async () => {
        await logActivity({
          action: "Failed to remove member (exception)",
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
      } as const;
    }
  });
