"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { after } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { logActivity } from "@/shared/server/logging";
import { purgeCache } from "@/services/caching/utils";
import { PaymentMethod, PaymentType } from "@prisma/client";
import { getAccountBalances } from "@/shared/server/account-balance";

export const waiveRentBalance = actionClient
  .use(
    authorize({
      payment: ["manage"],
    })
  )
  .inputSchema(
    z.object({
      tenancyId: z.number().int().positive(),
    })
  )
  .action(async ({ parsedInput: { tenancyId }, ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false,
        message: "You are not authorized to perform this action",
        logged: false,
      } as const;
    }

    // Ensure tenancy belongs to the org and is removed
    const tenancy = await prisma.tenancy.findFirst({
      where: {
        id: tenancyId,
        removedAt: { not: null },
        unit: {
          property: { organizationId: ctx.organization.organizationId },
        },
      },
      select: {
        id: true,
        unitId: true,
        tenantId: true,
        tenant: { select: { name: true } },
        unit: { select: { name: true, property: { select: { name: true } } } },
      },
    });

    if (!tenancy) {
      return {
        success: false,
        message: "This tenancy does not exist or is not removed",
        logged: false,
      } as const;
    }

    // Get current balance
    const balances = await getAccountBalances({ tenancyIds: [tenancyId] });
    const balance = balances[tenancyId]?.balance ?? 0;

    // Only waive if there are arrears (negative balance)
    if (balance >= 0) {
      return {
        success: false,
        message: "No outstanding balance to waive",
        logged: false,
      } as const;
    }

    const arrearsAmount = Math.abs(balance);

    // Create virtual payment to waive the arrears
    const payment = await prisma.rentPayment.create({
      data: {
        amount: arrearsAmount,
        paidAt: new Date(),
        method: PaymentMethod.BANK_TRANSFER, // Using BANK_TRANSFER for waiver
        description: "Rent balance waiver",
        reference: `WAIVER-${tenancyId}-${Date.now()}`,
        tenancyId: tenancyId,
        type: PaymentType.VIRTUAL,
      },
    });

    const actionDescription = `Waived rent balance (#${payment.id}) amount ${payment.amount} for tenant '${tenancy.tenant.name}' unit '${tenancy.unit.name}' property '${tenancy.unit.property.name}'`;
    after(async () => {
      await logActivity({
        action: actionDescription,
        status: "SUCCEEDED",
        entityType: "RentPayment",
        entityId: String(payment.id),
        metadata: { payment, tenancyId },
        organizationId: ctx.organization?.organizationId || null,
        userId: ctx.organization?.userId || null,
      });
    });

    purgeCache([
      {
        model: "RentPayment",
        orgId: ctx.organization.organizationId,
        id: payment.id,
        mode: "immediate" as const,
      },
      {
        model: "Tenancy",
        orgId: ctx.organization.organizationId,
        id: tenancy.id,
        mode: "swr" as const,
      },
      {
        model: "Tenant",
        orgId: ctx.organization.organizationId,
        id: tenancy.tenantId,
        mode: "swr" as const,
      },
    ]);

    return {
      success: true,
      message: `Rent balance of ${arrearsAmount} waived successfully`,
      logged: true,
      pagination: false,
      payload: payment,
    } as const;
  });

export default waiveRentBalance;