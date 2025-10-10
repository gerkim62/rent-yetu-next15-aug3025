"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { auth } from "@/lib/auth";
import { z } from "zod";
import { headers } from "next/headers";

const getWorkspaceMembersSchema = z.object({
  organizationId: z.string().optional(),
});

export const getWorkspaceMembers = actionClient
  .use(
    authorize(
      {
        workspace: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .inputSchema(getWorkspaceMembersSchema)
  .action(async ({ parsedInput, ctx }) => {
    try {
      const headersList = await headers();
      const result = await auth.api.listMembers({
        query: {
          organizationId:
            parsedInput.organizationId || ctx.organization.organizationId,
        },
        headers: headersList,
      });

      return {
        success: true,
        message: "Workspace members retrieved successfully",
        logged: false,
        payload: result.members || [],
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
