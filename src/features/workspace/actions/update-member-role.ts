"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { auth } from "@/lib/auth";
import { updateMemberRoleSchema } from "../schemas";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { APIError } from "better-auth/api";

export const updateMemberRole = actionClient
  .use(
    authorize({
      workspace: ["manage"],
    })
  )
  .inputSchema(updateMemberRoleSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false,
        message: "You do not have permission to update member roles",
        logged: false,
      } as const;
    }

    // Fetch the member to get their userId and user details, ensuring they belong to the organization
    const member = await prisma.member.findFirst({
      where: {
        id: parsedInput.memberId,
        organizationId: ctx.organization.organizationId,
      },
      select: {
        userId: true,
        role: true,
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    if (!member) {
      return {
        success: false,
        message: "Member not found",
        logged: false,
      } as const;
    }

    // Prevent users from changing their own role
    if (member.userId === ctx.organization.userId) {
      return {
        success: false,
        message: "You cannot change your own role",
        logged: false,
      } as const;
    }

    try {
      const headersList = await headers();
      const result = await auth.api.updateMemberRole({
        body: {
          memberId: parsedInput.memberId,
          role: parsedInput.role,
          organizationId:
            parsedInput.organizationId || ctx.organization.organizationId,
        },
        headers: headersList,
      });

      after(async () => {
        const newRoles = Array.isArray(parsedInput.role)
          ? parsedInput.role.join(", ")
          : parsedInput.role;
        await logActivity({
          action: `Updated ${member.user.name} (${member.user.email})'s role from ${member.role} to ${newRoles}`,
          status: "SUCCEEDED",
          entityType: "Member",
          metadata: parsedInput,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      return {
        success: true,
        message: "Member role updated successfully",
        logged: true,
        payload: result,
        pagination: false,
      } as const;
    } catch (error) {
      console.error("Error updating member role:", error);
      return {
        success: false,
        message: error instanceof APIError ? error.message : "An unexpected error occurred",
        logged: false,
      } as const;
    }
  });
