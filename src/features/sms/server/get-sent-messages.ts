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

export const getSentMessages = actionClient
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
      if (!ctx.permitted || !ctx.organization?.organizationId) {
        return {
          success: false as const,
          message: "You are not authorized to perform this action",
          logged: false,
        };
      }

      const [messages, count] = await fetchSentMessagesWithCaching({
        page,
        limit,
        organizationId: ctx.organization.organizationId,
      });

      // Transform the data to match the expected format
      const transformedMessages = messages.map((message) => ({
        ...message,
        recipients: message.to.map((tenant) => ({
          id: tenant.id.toString(),
          name: tenant.name,
          phone: tenant.phone,
          propertyName: tenant.tenancies[0]?.unit.property.name,
          unitNumber: tenant.tenancies[0]?.unit.name,
          // Note: arrears calculation would need additional logic
        })),
      }));

      return {
        success: true as const,
        message: "Sent messages fetched successfully",
        logged: false as const,
        payload: transformedMessages,
        pagination: createPaginationMeta({ page, limit, total: count }),
      };
    } catch (error) {
      console.error("Error fetching sent messages:", error);
      return {
        success: false as const,
        message: "Failed to fetch sent messages",
        logged: true as const,
      };
    }
  });

async function fetchSentMessagesWithCaching({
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
    model: "SmsSent",
    orgId: organizationId,
  });

  const [messages, count] = await Promise.all([
    prisma.smsSent.findMany({
      take: limit,
      skip: (page - 1) * limit,
      orderBy: { createdAt: "desc" },
      where: {
        organizationId,
      },
      include: {
        sentBy: {
          select: {
            name: true,
            email: true,
          },
        },

        to: {
          select: {
            id: true,
            name: true,
            phone: true,
            tenancies: {
              where: { removedAt: null },
              take: 1,
              orderBy: { id: "desc" },
              include: {
                unit: {
                  select: {
                    name: true,
                    property: {
                      select: {
                        name: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    }),
    prisma.smsSent.count({
      where: {
        organizationId,
      },
    }),
  ]);

  return [messages, count] as const;
}

export default getSentMessages;
