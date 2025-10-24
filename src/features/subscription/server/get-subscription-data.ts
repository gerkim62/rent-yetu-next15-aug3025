import actionClient from "@/lib/safe-action";
import "server-only";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import {
  getActiveSubscriptionWhereClause,
  getActiveCustomPriceWhereClause,
} from "@/shared/utils/db";
import { z } from "zod";
import { enrollToCaching } from "@/services/caching/utils";

const Schema = z.object({});

async function fetchSubscriptionDataWithCaching(organizationId: string) {
  "use cache";
  enrollToCaching([
    { model: "Subscription", orgId: organizationId },
    { model: "SmsPurchase", orgId: organizationId },
    { model: "SmsSent", orgId: organizationId },
  ]);

  // Get active subscription
  const activeSubscription = await prisma.subscription.findFirst({
    where: {
      organizationId,
      startDate: {
        lte: new Date(),
      },
      ...getActiveSubscriptionWhereClause(),
    },
    orderBy: {
      startDate: "desc",
    },
  });

  // Get active custom price
  const activeCustomPrice = await prisma.customPrice.findFirst({
    where: {
      organizationId,
      ...getActiveCustomPriceWhereClause(),
    },
    orderBy: {
      activeSince: "desc",
    },
  });

  // Calculate SMS remaining
  const [smsPurchased, smsSent] = await Promise.all([
    prisma.smsPurchase.aggregate({
      where: { organizationId },
      _sum: { smsCount: true },
    }),
    prisma.smsSent.count({
      where: {
        organizationId,
        status: "sent",
      },
    }),
  ]);

  const totalSmsPurchased = smsPurchased._sum.smsCount || 0;
  const totalSmsSent = smsSent;
  const smsRemaining = totalSmsPurchased - totalSmsSent;

  return {
    activeSubscription,
    activeCustomPrice,
    smsData: {
      totalPurchased: totalSmsPurchased,
      totalSent: totalSmsSent,
      remaining: smsRemaining,
    },
  };
}

export const getSubscriptionData = actionClient
  .inputSchema(Schema)
  .use(
    authorize(
      {
        workspace: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .action(async ({ ctx }) => {
    try {
      const organizationId = ctx.organization.organizationId;

      const data = await fetchSubscriptionDataWithCaching(organizationId);

      return {
        success: true as const,
        message: "Subscription data fetched successfully",
        logged: false as const,
        pagination: false as const,
        payload: data,
      };
    } catch (error) {
      console.error("Error fetching subscription data:", error);
      return {
        success: false as const,
        message: "Failed to fetch subscription data",
        logged: false as const,
        pagination: false as const,
      };
    }
  });

export default getSubscriptionData;
