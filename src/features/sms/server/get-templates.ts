import actionClient from "@/lib/safe-action";
import "server-only";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { enrollToCaching } from "@/services/caching/utils";

export const getTemplates = actionClient
  .use(
    authorize(
      {
        sms: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .action(async ({ ctx }) => {
    try {
      "use cache";
      enrollToCaching({
        model: "SmsTemplate",
        orgId: ctx.organization.organizationId,
      });

      const templates = await prisma.smsTemplate.findMany({
        where: {
          organizationId: ctx.organization.organizationId,
        },
        orderBy: { createdAt: "desc" },
      });

      return {
        success: true as const,
        message: "Templates fetched successfully",
        logged: false as const,
        payload: templates,
      };
    } catch (error) {
      console.error("Error fetching SMS templates:", error);
      return {
        success: false as const,
        message: "Failed to fetch templates",
        logged: true as const,
      };
    }
  });

export default getTemplates;