"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { auth } from "@/lib/auth";
import { updateWorkspaceSchema } from "../schemas";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { headers } from "next/headers";

export const updateWorkspace = actionClient
  .use(
    authorize({
      workspace: ["manage"],
    })
  )
  .inputSchema(updateWorkspaceSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: `Attempted to update workspace name to "${parsedInput.name}" without permission`,
          status: "UNAUTHORIZED",
          entityType: "Organization",
          metadata: parsedInput,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      return {
        success: false,
        message: "You do not have permission to update this workspace",
        logged: true,
      } as const;
    }

    try {
      const headersList = await headers();
      const result = await auth.api.updateOrganization({
        body: {
          data: {
            name: parsedInput.name,
          },
          organizationId:
            parsedInput.organizationId || ctx.organization.organizationId,
        },
        headers: headersList,
      });

      if (!result) {
        after(async () => {
          await logActivity({
            action: `Failed to update workspace name to "${parsedInput.name}": No result returned from API`,
            status: "FAILED",
            entityType: "Organization",
            metadata: parsedInput,
            organizationId: ctx.organization?.organizationId || null,
            userId: ctx.organization?.userId || null,
          });
        });

        return {
          success: false,
          message: "Failed to update workspace",
          logged: true,
        } as const;
      }

      after(async () => {
        await logActivity({
          action: `Updated Workspace (#${ctx.organization?.organizationId}) name to "${parsedInput.name}"`,
          status: "SUCCEEDED",
          entityType: "Organization",
          metadata: parsedInput,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      return {
        success: true,
        message: "Workspace updated successfully",
        logged: true,
        payload: result,
        pagination: false,
      } as const;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      after(async () => {
        await logActivity({
          action: `Failed to update workspace name to "${parsedInput.name}": ${errorMessage}`,
          status: "FAILED",
          entityType: "Organization",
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
