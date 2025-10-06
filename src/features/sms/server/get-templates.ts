import actionClient from "@/lib/safe-action";
import "server-only";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { enrollToCaching } from "@/services/caching/utils";
import { PaginationInputSchema } from "@/shared/schemas/pagination";
import { createPaginationMeta } from "@/shared/utils/pagination";
import z from "zod";

const Schema = z.object({
  ...PaginationInputSchema.in.shape,
});

export const getTemplates = actionClient
  .inputSchema(Schema)
  .use(
    authorize(
      {
        sms: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .action(async ({ parsedInput: { page, limit }, ctx }) => {
    try {
      const [templates, count] = await fetchTemplatesWithCaching({
        page,
        limit,
        organizationId: ctx.organization.organizationId,
      });

      return {
        success: true as const,
        message: "Templates fetched successfully",
        logged: false as const,
        payload: templates,
        pagination: createPaginationMeta({
          page,
          limit,
          total: count,
        }),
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
  page,
  limit,
  organizationId,
}: {
  page: number;
  limit: number;
  organizationId: string;
}) {
  "use cache";
  enrollToCaching({
    model: "SmsTemplate",
    orgId: organizationId,
  });

  const [templates, count] = await Promise.all([
    prisma.smsTemplate.findMany({
      take: limit,
      skip: (page - 1) * limit,
      where: {
        organizationId,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.smsTemplate.count({
      where: {
        organizationId,
      },
    }),
  ]);

  return [templates, count] as const;
}

export default getTemplates;