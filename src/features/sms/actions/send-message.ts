"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { after } from "next/server";
import { logActivity } from "@/shared/server/logging";
import { purgeCache } from "@/services/caching/utils";
import { sendMessageSchema } from "../schemas/message-schema";
import { getAccountBalances } from "@/features/tenants/server/get-account-balance";
import { sendSMS } from "@/services/sms";

export const sendMessage = actionClient
  .use(
    authorize({
      sms: ["manage"],
    })
  )
  .inputSchema(sendMessageSchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      after(async () => {
        await logActivity({
          action: "Tried to send SMS without permission",
          status: "UNAUTHORIZED",
          entityType: "SmsSent",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: true,
        pagination: false,
      } as const;
    }

    try {
      // Get recipients based on the selected criteria
      const recipients = await getRecipients(
        parsedInput,
        ctx.organization.organizationId
      );

      if (recipients.length === 0) {
        return {
          success: false,
          message: "No recipients found matching the criteria",
          logged: false,
          pagination: false,
        } as const;
      }

      // Get the message content
      let messageContent: string;
      if (
        parsedInput.messageType === "template" &&
        parsedInput.selectedTemplate
      ) {
        const template = await prisma.smsTemplate.findFirst({
          where: {
            id: parseInt(parsedInput.selectedTemplate),
            organizationId: ctx.organization.organizationId,
          },
        });

        if (!template) {
          return {
            success: false,
            message: "Selected template not found",
            logged: false,
            pagination: false,
          } as const;
        }

        messageContent = template.content;
      } else {
        messageContent = parsedInput.customMessage!;
      }

      // Create the SMS record
      
      const smsSent = await prisma.smsSent.create({
        data: {
          organizationId: ctx.organization.organizationId,
          message: messageContent,
          sentById: ctx.organization.userId,

        //   recipient is not an array in the database schema
        // we need to use txn

        
          recipient: {
            connect: recipients.map((r) => ({ id: parseInt(r.id) })),
          },
        },
        include: {
          recipient: {
            select: {
              id: true,
              name: true,
              phone: true,
            },
          },
        },
      });

      // TODO: Actually send SMS messages via SMS service
      // This would integrate with an SMS provider like Twilio, Africa's Talking, etc.

      const actionDescription = `Sent SMS to ${recipients.length} recipient(s)`;
      after(async () => {
        await logActivity({
          action: actionDescription,
          status: "SUCCEEDED",
          entityType: "SmsSent",
          entityId: String(smsSent.id),
          metadata: {
            input: parsedInput,
            recipientCount: recipients.length,
            recipientIds: recipients.map((r) => r.id),
          },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });

      purgeCache([
        {
          model: "SmsSent",
          orgId: ctx.organization.organizationId,
        },
      ]);

      return {
        success: true,
        message: `Message sent to ${recipients.length} recipient(s)`,
        logged: true,
        payload: {
          smsSent,
          recipients: recipients.length,
        },
        pagination: false,
      } as const;
    } catch (error) {
      console.error("Error sending SMS:", error);
      after(async () => {
        await logActivity({
          action: "Failed to send SMS",
          status: "FAILED",
          entityType: "SmsSent",
          metadata: {
            input: parsedInput,
            error: error instanceof Error ? error.message : String(error),
          },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "Failed to send message",
        logged: true,
        pagination: false,
      } as const;
    }
  });

async function getRecipients(input: any, organizationId: string) {
  const baseWhere = {
    tenancies: {
      some: {
        removedAt: null,
        unit: {
          property: { organizationId },
        },
      },
    },
  };

  let whereClause: any = baseWhere;

  switch (input.recipientType) {
    case 'all-tenants':
      // Already covered by baseWhere
      break;

    case 'tenants-with-arrears':
      // Get tenants with negative balance
      const tenantsWithArrears = await getTenantsWithArrears(organizationId);
      whereClause = {
        ...baseWhere,
        id: { in: tenantsWithArrears },
      };
      break;

    case 'tenants-arrears-amount':
      if (input.amount && input.amountOperator) {
        const tenantsWithSpecificArrears = await getTenantsWithSpecificArrears(
          organizationId,
          input.amountOperator,
          parseInt(input.amount)
        );
        whereClause = {
          ...baseWhere,
          id: { in: tenantsWithSpecificArrears },
        };
      }
      break;

    case 'new-tenants':
      // Tenants created in the last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      whereClause = {
        ...baseWhere,
        createdAt: { gte: thirtyDaysAgo },
      };
      break;

    case 'active-tenants':
      // Already covered by baseWhere (tenants with active tenancies)
      break;

    case 'tenants-expiring-lease':
      // This would require lease end dates - for now, skip
      return [];

    case 'specific-property':
      if (input.propertyId) {
        whereClause = {
          ...baseWhere,
          tenancies: {
            some: {
              removedAt: null,
              unit: {
                propertyId: parseInt(input.propertyId),
              },
            },
          },
        };
      }
      break;

    case 'vacant-properties':
      // This would be property owners/managers - for now, skip
      return [];

    default:
      break;
  }

  const tenants = await prisma.tenant.findMany({
    where: whereClause,
    select: {
      id: true,
      name: true,
      phone: true,
      tenancies: {
        where: { removedAt: null },
        take: 1,
        orderBy: { id: 'desc' },
        include: {
          unit: {
            select: {
              name: true,
              property: {
                select: { name: true },
              },
            },
          },
        },
      },
    },
  });

  return tenants.map(tenant => ({
    id: tenant.id.toString(),
    name: tenant.name,
    phone: tenant.phone,
    propertyName: tenant.tenancies[0]?.unit.property.name,
    unitNumber: tenant.tenancies[0]?.unit.name,
  }));
}

async function getTenantsWithArrears(organizationId: string): Promise<number[]> {
  // Get all tenancies for the organization
  const tenancies = await prisma.tenancy.findMany({
    where: {
      removedAt: null,
      unit: {
        property: { organizationId },
      },
    },
    select: { id: true },
  });

  const tenancyIds = tenancies.map(t => t.id);
  const balances = await getAccountBalances({ tenancyIds });

  // Return tenant IDs where balance is negative (arrears)
  const tenantsWithArrears: number[] = [];

  for (const tenancy of tenancies) {
    const balance = balances[tenancy.id];
    if (balance && balance.balance < 0) {
      // Find the tenant for this tenancy
      const tenant = await prisma.tenancy.findUnique({
        where: { id: tenancy.id },
        select: { tenantId: true },
      });
      if (tenant) {
        tenantsWithArrears.push(tenant.tenantId);
      }
    }
  }

  return [...new Set(tenantsWithArrears)]; // Remove duplicates
}

async function getTenantsWithSpecificArrears(
  organizationId: string,
  operator: string,
  amount: number
): Promise<number[]> {
  // Similar to above but with amount filtering
  const tenancies = await prisma.tenancy.findMany({
    where: {
      removedAt: null,
      unit: {
        property: { organizationId },
      },
    },
    select: { id: true },
  });

  const tenancyIds = tenancies.map(t => t.id);
  const balances = await getAccountBalances({ tenancyIds });

  const tenantsWithArrears: number[] = [];

  for (const tenancy of tenancies) {
    const balance = balances[tenancy.id];
    if (balance) {
      const arrearsAmount = Math.abs(balance.balance);
      let matches = false;

      switch (operator) {
        case 'gt':
          matches = arrearsAmount > amount;
          break;
        case 'lt':
          matches = arrearsAmount < amount;
          break;
        case 'eq':
          matches = arrearsAmount === amount;
          break;
      }

      if (matches && balance.balance < 0) {
        const tenant = await prisma.tenancy.findUnique({
          where: { id: tenancy.id },
          select: { tenantId: true },
        });
        if (tenant) {
          tenantsWithArrears.push(tenant.tenantId);
        }
      }
    }
  }

  return [...new Set(tenantsWithArrears)];
}

export default sendMessage;