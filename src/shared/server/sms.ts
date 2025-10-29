"use server";

import "server-only";
import { prisma } from "@/lib/prisma";
import { sendSMS } from "@/services/sms";
import { enrollToCaching, purgeCache } from "@/services/caching/utils";
import { TemplateEvent, SettingKey } from "@prisma/client";
import { getActiveTenancyWhereClause } from "@/shared/utils/db";
import { formatDate, formatCurrency } from "@/lib/format";

const EVENT_TO_SETTING_KEY: Record<TemplateEvent, SettingKey> = {
  new_tenant: "new_tenancy_sms_to_tenant",
  payment_added: "payment_recorded_sms_to_tenant",
  online_payment: "online_payment_sms_to_tenant",
  move_out: "move_out_sms_to_tenant",
  rent_change: "rent_change_sms_to_tenant",
  general: "new_tenancy_sms_to_tenant", // fallback, but shouldn't be used
};

async function getTenantWithTenancy(organizationId: string, tenantId: number) {
  "use cache";
  enrollToCaching({
    model: "Tenant",
    orgId: organizationId,
    id: tenantId,
  });
  enrollToCaching({
    model: "Tenancy",
    orgId: organizationId,
  });
  enrollToCaching({
    model: "Unit",
    orgId: organizationId,
  });
  enrollToCaching({
    model: "Property",
    orgId: organizationId,
  });

  return prisma.tenant.findFirst({
    where: {
      id: tenantId,
      tenancies: {
        some: {
          unit: {
            property: {
              organizationId,
            },
          },
        },
      },
    },
    select: {
      name: true,
      phone: true,
      tenancies: {
        where: {
          AND: [
            {
              unit: {
                property: {
                  organizationId,
                },
              },
            },
            getActiveTenancyWhereClause(), // Include active tenancy conditions
          ],
        },
        select: {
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
        orderBy: {
          assignedAt: "desc", // Get the most recently assigned tenancy
        },
        take: 1, // Get the most recent active tenancy
      },
    },
  });
}

async function getSmsTemplate(organizationId: string, event: TemplateEvent) {
  "use cache";
  enrollToCaching({
    model: "SmsSetting",
    orgId: organizationId,
  });

  const setting = await prisma.smsSetting.findFirst({
    where: {
      organizationId,
      key: EVENT_TO_SETTING_KEY[event],
      enabled: true,
    },
    include: {
      template: true,
    },
  });
  return setting?.template || null;
}

export async function sendPaymentRecordedSms({
  organizationId,
  tenantId,
  paymentAmount,
  userId,
}: {
  organizationId: string;
  tenantId: number;
  paymentAmount: number;
  userId?: string;
}) {
  try {
    const [template, tenant] = await Promise.all([
      getSmsTemplate(organizationId, "payment_added"),
      getTenantWithTenancy(organizationId, tenantId),
    ]);

    if (!template || !tenant || !tenant.tenancies[0]) return;

    const tenancy = tenant.tenancies[0];

    let message = template.content;
    message = message.replace(/\[TenantName\]/g, tenant.name);
    message = message.replace(/\[PropertyName\]/g, tenancy.unit.property.name);
    message = message.replace(/\[UnitName\]/g, tenancy.unit.name);
    message = message.replace(
      /\[PaymentAmount\]/g,
      formatCurrency(paymentAmount, "Ksh")
    );

    const result = await sendSMS({
      phoneNumbers: [tenant.phone],
      message,
    });

    const isSuccess =
      result.status === "complete" && result.data[0]?.status === "success";

    const smsSent = await prisma.smsSent.create({
      data: {
        recipientId: tenantId,
        message,
        status: isSuccess ? "sent" : "failed",
        sentById: userId || null, // Use null if no userId provided
        organizationId,
      },
    });

    if (!isSuccess) {
      await prisma.sendingError.create({
        data: {
          code: result.status === "error" ? result.error_code : -1,
          clientMessage: result.clientMessage,
          developerMessage: result.developerMessage,
          smsSentId: smsSent.id,
        },
      });
    }

    purgeCache([
      {
        model: "SmsSent",
        orgId: organizationId,
        mode: "swr" as const,
      },
    ]);
  } catch (error) {
    console.error("Error saving payment recorded SMS:", error);
  }
}

export async function sendTenantAddedSms({
  organizationId,
  tenantId,
  userId,
}: {
  organizationId: string;
  tenantId: number;
  userId?: string;
}) {
  try {
    const [template, tenant] = await Promise.all([
      getSmsTemplate(organizationId, "new_tenant"),
      getTenantWithTenancy(organizationId, tenantId),
    ]);

    if (!template || !tenant || !tenant.tenancies[0]) return;

    const tenancy = tenant.tenancies[0];

    let message = template.content;
    message = message.replace(/\[TenantName\]/g, tenant.name);
    message = message.replace(/\[PropertyName\]/g, tenancy.unit.property.name);
    message = message.replace(/\[UnitName\]/g, tenancy.unit.name);

    const result = await sendSMS({
      phoneNumbers: [tenant.phone],
      message,
    });

    const isSuccess =
      result.status === "complete" && result.data[0]?.status === "success";

    const smsSent = await prisma.smsSent.create({
      data: {
        recipientId: tenantId,
        message,
        status: isSuccess ? "sent" : "failed",
        sentById: userId || null, // Use null if no userId provided
        organizationId,
      },
    });

    if (!isSuccess) {
      await prisma.sendingError.create({
        data: {
          code: result.status === "error" ? result.error_code : -1,
          clientMessage: result.clientMessage,
          developerMessage: result.developerMessage,
          smsSentId: smsSent.id,
        },
      });
    }

    purgeCache([
      {
        model: "SmsSent",
        orgId: organizationId,
        mode: "swr" as const,
      },
    ]);
  } catch (error) {
    console.error("Error saving tenant added SMS:", error);
  }
}

export async function sendMoveOutSms({
  organizationId,
  tenantId,
  moveOutDate,
  userId,
}: {
  organizationId: string;
  tenantId: number;
  moveOutDate: Date;
  userId?: string;
}) {
  try {
    const [template, tenant] = await Promise.all([
      getSmsTemplate(organizationId, "move_out"),
      getTenantWithTenancy(organizationId, tenantId),
    ]);

    if (!template || !tenant || !tenant.tenancies[0]) return;

    const tenancy = tenant.tenancies[0];

    let message = template.content;
    message = message.replace(/\[TenantName\]/g, tenant.name);
    message = message.replace(/\[PropertyName\]/g, tenancy.unit.property.name);
    message = message.replace(/\[UnitName\]/g, tenancy.unit.name);
    message = message.replace(/\[MoveOutDate\]/g, formatDate(moveOutDate));

    const result = await sendSMS({
      phoneNumbers: [tenant.phone],
      message,
    });

    const isSuccess =
      result.status === "complete" && result.data[0]?.status === "success";

    const smsSent = await prisma.smsSent.create({
      data: {
        recipientId: tenantId,
        message,
        status: isSuccess ? "sent" : "failed",
        sentById: userId || null, // Use null if no userId provided
        organizationId,
      },
    });

    if (!isSuccess) {
      await prisma.sendingError.create({
        data: {
          code: result.status === "error" ? result.error_code : -1,
          clientMessage: result.clientMessage,
          developerMessage: result.developerMessage,
          smsSentId: smsSent.id,
        },
      });
    }

    purgeCache([
      {
        model: "SmsSent",
        orgId: organizationId,
        mode: "swr" as const,
      },
    ]);
  } catch (error) {
    console.error("Error saving move out SMS:", error);
  }
}

export async function sendRentChangeSms({
  organizationId,
  tenantId,
  newRentAmount,
  effectiveDate,
  userId,
}: {
  organizationId: string;
  tenantId: number;
  newRentAmount: number;
  effectiveDate: Date;
  userId?: string;
}) {
  try {
    const [template, tenant] = await Promise.all([
      getSmsTemplate(organizationId, "rent_change"),
      getTenantWithTenancy(organizationId, tenantId),
    ]);

    if (!template || !tenant || !tenant.tenancies[0]) return;

    const tenancy = tenant.tenancies[0];

    let message = template.content;
    message = message.replace(/\[TenantName\]/g, tenant.name);
    message = message.replace(/\[PropertyName\]/g, tenancy.unit.property.name);
    message = message.replace(/\[UnitName\]/g, tenancy.unit.name);
    message = message.replace(
      /\[NewRentAmount\]/g,
      formatCurrency(newRentAmount, "Ksh")
    );
    message = message.replace(/\[EffectiveDate\]/g, formatDate(effectiveDate));

    const result = await sendSMS({
      phoneNumbers: [tenant.phone],
      message,
    });

    const isSuccess =
      result.status === "complete" && result.data[0]?.status === "success";

    const smsSent = await prisma.smsSent.create({
      data: {
        recipientId: tenantId,
        message,
        status: isSuccess ? "sent" : "failed",
        sentById: userId || null, // Use null if no userId provided
        organizationId,
      },
    });

    if (!isSuccess) {
      await prisma.sendingError.create({
        data: {
          code: result.status === "error" ? result.error_code : -1,
          clientMessage: result.clientMessage,
          developerMessage: result.developerMessage,
          smsSentId: smsSent.id,
        },
      });
    }

    purgeCache([
      {
        model: "SmsSent",
        orgId: organizationId,
        mode: "swr" as const,
      },
    ]);
  } catch (error) {
    console.error("Error saving rent change SMS:", error);
  }
}
