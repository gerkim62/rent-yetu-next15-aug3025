import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { enrollToCaching } from "@/services/caching/utils";
import "server-only";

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
      const [templates] = await fetchTemplatesWithCaching({
        organizationId: ctx.organization.organizationId,
      });

      console.log("Fetched SMS templates:", templates);

      return {
        success: true as const,
        message: "Templates fetched successfully",
        logged: false as const,
        payload: templates,
        pagination: false as const,
      };
    } catch (error) {
      console.error("Error fetching SMS templates:", error);
      return {
        success: false as const,
        message: "Failed to fetch templates",
        logged: true as const,
        pagination: false,
      };
    }
  });

async function fetchTemplatesWithCaching({
  organizationId,
}: {
  organizationId: string;
}) {
  "use cache";
  enrollToCaching({
    model: "SmsTemplate",
    orgId: organizationId,
  });

  const [templates] = await Promise.all([
    prisma.smsTemplate.findMany({
      where: {
        organizationId,
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return [templates] as const;
}

export default getTemplates;
