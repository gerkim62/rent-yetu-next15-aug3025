import { MessageInput } from "@/features/sms/schemas/message-schema";
import { prisma } from "@/lib/prisma";
import { getActiveTenancyWhereClause } from "@/shared/utils/db";
import { Prisma } from "@prisma/client";

type Recipient = {
  id: string;
  phoneNumber: string;
  message: string;
  propertyName: string;
  unitName: string;
};

async function getRecipients(
  messageInput: MessageInput,
  organizationId: string
): Promise<Recipient[]> {
  let whereTenant: Prisma.TenantWhereInput = {};

  if (messageInput.recipients.type === "list") {
    whereTenant.id = { in: messageInput.recipients.recipients };
  } else {
    const filters = messageInput.recipients.filters;
    if (filters.propertyId !== "all") {
      whereTenant.tenancies = {
        some: {
          unit: {
            property: {
              id: filters.propertyId,
              organizationId,
            },
          },
        },
      };
    }
    if (filters.daysJoined) {
      const days = filters.daysJoined;
      const date = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
      whereTenant.createdAt = { gte: date };
    }
  }

  // Find tenancies where the tenant satisfies the filters
  const tenancies = await prisma.tenancy.findMany({
    where: {
      ...getActiveTenancyWhereClause(),
      tenant: whereTenant,
      unit: {
        property: {
          organizationId,
        },
      },
    },
    select: {
      tenant: {
        select: {
          id: true,
          phone: true,
        },
      },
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
  });

  return tenancies.map((tenancy) => ({
    id: tenancy.tenant.id.toString(),
    phoneNumber: tenancy.tenant.phone,
    message: messageInput.template,
    propertyName: tenancy.unit.property.name,
    unitName: tenancy.unit.name,
  }));
}

export { getRecipients };
