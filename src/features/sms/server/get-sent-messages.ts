import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { enrollToCaching } from "@/services/caching/utils";
import { PaginationInputSchema } from "@/shared/schemas/pagination";
import { createPaginationMeta } from "@/shared/utils/pagination";
import { MessageWithDetails } from "../types";
import "server-only";
import z from "zod";
import { getActiveTenancyWhereClause } from "@/shared/utils/db";

const Schema = z.object({
  ...PaginationInputSchema.in.shape,
  search: z.string().optional(),
  status: z.enum(["sent", "failed"]).optional(),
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
  .action(async ({ parsedInput: { page, limit, search, status }, ctx }) => {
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
        search,
        status,
      });

      return {
        success: true as const,
        message: "Sent messages fetched successfully",
        logged: false as const,
        payload: messages,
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
  search,
  status,
}: {
  page: number;
  limit: number;
  organizationId: string;
  search?: string;
  status?: "sent" | "failed";
}): Promise<[MessageWithDetails[], number]> {
  "use cache";
  enrollToCaching({
    model: "SmsSent",
    orgId: organizationId,
  });

  const where = {
    organizationId,
    ...(status && { status }),
    ...(search && {
      OR: [
        { message: { contains: search, mode: "insensitive" as const } },
        {
          sentBy: { name: { contains: search, mode: "insensitive" as const } },
        },
        {
          recipient: {
            name: { contains: search, mode: "insensitive" as const },
          },
        },
      ],
    }),
  };

  const [messages, count] = await Promise.all([
    prisma.smsSent.findMany({
      take: limit,
      skip: (page - 1) * limit,
      orderBy: { createdAt: "desc" },
      where,
      include: {
        sentBy: {
          select: {
            name: true,
            email: true,
          },
        },
        error: true,
        recipient: {
          select: {
            id: true,
            name: true,
            phone: true,
            tenancies: {
              where: getActiveTenancyWhereClause(),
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
      where,
    }),
  ]);

  return [messages, count] as const;
}

export default getSentMessages;
