"use server";

import { fetchTenantOptionsWithCaching } from "@/features/document-management/server/get-documents";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import "server-only";

export const getTenantsForSelection = actionClient
  .use(
    authorize(
      {
        tenant: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .action(async ({ ctx }) => {
    try {
      const tenants = await fetchTenantOptionsWithCaching({
        organizationId: ctx.organization.organizationId,
      });

      return {
        success: true as const,
        message: "Tenants fetched successfully",
        logged: false as const,
        payload: tenants,
        pagination: false as const,
      };
    } catch (error) {
      console.error("Error fetching tenants:", error);
      return {
        success: false as const,
        message: "Failed to fetch tenants",
        logged: false as const,
        pagination: false as const,
      };
    }
  });

export default getTenantsForSelection;
