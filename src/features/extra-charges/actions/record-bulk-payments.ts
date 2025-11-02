"use server";

import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { logActivity } from "@/shared/server/logging";
import { purgeCache } from "@/services/caching/utils";
import { PaymentMethod, PaymentType } from "@prisma/client";
import { z } from "zod";
import { getActiveTenancyWhereClause } from "@/shared/utils/db";
import { after } from "next/server";

const paymentItemSchema = z.object({
  unitExtraChargeId: z.number().int().positive(),
  amount: z.number().positive(),
  paidAt: z.date(),
  method: z.nativeEnum(PaymentMethod),
  reference: z.string().optional(),
  description: z.string().optional(),
});

const schema = z.object({
  payments: z
    .array(paymentItemSchema)
    .min(1, "At least one payment is required"),
});

export const recordBulkExtraChargePayments = actionClient
  .use(
    authorize(
      {
        payment: ["manage"],
      },
      { showForbiddenPage: true }
    )
  )
  .inputSchema(schema)
  .action(async ({ ctx, parsedInput }) => {
    try {
      const { payments } = parsedInput;
      const { organizationId } = ctx.organization;

      // Validate all charges exist and get their details
      const chargeIds = payments.map((p) => p.unitExtraChargeId);
      const charges = await prisma.unitExtraCharge.findMany({
        where: {
          id: { in: chargeIds },
          unit: {
            property: {
              organizationId,
            },
          },
        },
        select: {
          id: true,
          unitId: true,
          extraCharge: {
            select: {
              id: true,
              name: true,
            },
          },
          unit: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      if (charges.length !== chargeIds.length) {
        return {
          success: false,
          message:
            "One or more charges not found or don't belong to your organization",
          pagination: false,
          logged: false,
        } as const;
      }

      // Get current tenancies for each unit
      const unitIds = [...new Set(charges.map((c) => c.unitId))];
      const tenancies = await prisma.tenancy.findMany({
        where: {
          unitId: { in: unitIds },
          ...getActiveTenancyWhereClause(),
        },
        select: {
          id: true,
          unitId: true,
          tenant: {
            select: {
              name: true,
            },
          },
        },
      });

      // Create a map of unitId to tenancyId
      const unitToTenancy = new Map(tenancies.map((t) => [t.unitId, t]));

      // Prepare payment records
      const paymentRecords = [];
      const successfulPayments = [];
      const failedPayments = [];

      for (const payment of payments) {
        const charge = charges.find((c) => c.id === payment.unitExtraChargeId);
        if (!charge) continue;

        const tenancy = unitToTenancy.get(charge.unitId);
        if (!tenancy) {
          failedPayments.push({
            chargeId: payment.unitExtraChargeId,
            chargeName: charge.extraCharge.name,
            unitName: charge.unit.name,
            reason: "No active tenant found",
          });
          continue;
        }

        paymentRecords.push({
          amount: payment.amount,
          paidAt: payment.paidAt,
          method: payment.method,
          type: PaymentType.REAL,
          reference: payment.reference,
          description: payment.description,
          tenancyId: tenancy.id,
          unitExtraChargeId: payment.unitExtraChargeId,
          organizationId,
        });

        successfulPayments.push({
          chargeId: payment.unitExtraChargeId,
          chargeName: charge.extraCharge.name,
          unitName: charge.unit.name,
          tenantName: tenancy.tenant.name,
          amount: payment.amount,
        });
      }

      // Record all payments in a transaction
      if (paymentRecords.length > 0) {
        await prisma.extraChargePayment.createMany({
          data: paymentRecords,
        });

        // Purge cache
        await purgeCache({
          model: "ExtraChargePayment",
          orgId: organizationId,
          mode: "immediate",
        });

        // Log activity
        const paymentSummary = successfulPayments
          .map(
            (p) =>
              `${p.chargeName} (${p.unitName}) - ${p.tenantName}: Ksh ${p.amount.toFixed(2)}`
          )
          .join(", ");

        after(async () => {
          await logActivity({
            action: `Record Bulk Extra Charge Payments - ${successfulPayments.length} payment(s): ${paymentSummary}`,
            organizationId,
            userId: ctx.organization.userId,
            status: "SUCCEEDED",
          });
        });
      }

      return {
        success: true,
        message: `Successfully recorded ${successfulPayments.length} payment(s)${failedPayments.length > 0 ? `. ${failedPayments.length} payment(s) failed` : ""}`,
        payload: {
          successful: successfulPayments,
          failed: failedPayments,
        },
        pagination: false,
        logged: false,
      } as const;
    } catch (error) {
      console.error("Error recording bulk payments:", error);
      return {
        success: false,
        message: "Failed to record bulk payments",
        pagination: false,
        logged: false,
      } as const;
    }
  });
