"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { enrollToCaching } from "@/services/caching/utils";

export const getRecipients = actionClient
  .use(
    authorize({
      sms: ["read"],
    })
  )
  .action(async ({ ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: false,
      } as const;
    }

    try {
      const recipients = await fetchRecipientsWithCaching({
        organizationId: ctx.organization.organizationId,
      });

      return {
        success: true,
        message: `Found ${recipients.length} recipient(s)`,
        logged: false,
        payload: recipients,
        pagination: false,
      } as const;
    } catch (error) {
      console.error("Error fetching recipients:", error);
      return {
        success: false,
        message: "Failed to fetch recipients",
        logged: false,
      } as const;
    }
  });

export default getRecipients;

async function fetchRecipientsWithCaching({
  organizationId,
}: {
  organizationId: string;
}) {
  "use cache";
  enrollToCaching({
    model: "Tenancy",
    orgId: organizationId,
  });

  const recipients = await prisma.tenancy.findMany({
    where: {
      unit: {
        property: {
          organizationId,
        },
      },
    },
  });

  return recipients;
}