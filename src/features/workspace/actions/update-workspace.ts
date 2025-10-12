"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { auth } from "@/lib/auth";
import { updateWorkspaceSchema } from "../schemas";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { headers } from "next/headers";
import { APIError } from "better-auth/api";
import { diffObjects } from "@/lib/diff";

export const updateWorkspace = actionClient
  .use(
    authorize({
      workspace: ["manage"],
    })
  )
  .inputSchema(updateWorkspaceSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false,
        message: "You do not have permission to update this workspace",
        logged: false,
      } as const;
    }

    try {
      // Get current organization details before update
      const headersList = await headers();
      const currentOrg = await auth.api.getFullOrganization({
        headers: headersList,
      });

      if (!currentOrg) {
        return {
          success: false,
          message: "Failed to get current organization details",
          logged: false,
        } as const;
      }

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
        return {
          success: false,
          message: "Failed to update workspace",
          logged: false,
        } as const;
      }

      const before = { name: currentOrg.name };
      const afterData = { name: result.name };
      const diffText = diffObjects(before, afterData) || "no changes";

      after(async () => {
        await logActivity({
          action: `Updated workspace: ${diffText}`,
          status: "SUCCEEDED",
          entityType: "Organization",
          entityId: ctx.organization.organizationId.toString(),
          metadata: { before, after: afterData, changes: parsedInput },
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
      console.error("Error updating workspace:", error);
      return {
        success: false,
        message: error instanceof APIError ? error.message : "An unexpected error occurred",
        logged: false,
      } as const;
    }
  });
