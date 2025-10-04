"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { enrollToCaching } from "@/services/caching/utils";
import { TransactionType } from "@prisma/client";

async function fetchPaymentsWithCaching({
  organizationId,
}: {
  organizationId: string;
}) {
  "use cache";
  enrollToCaching([{
    model: "Transaction",
    orgId: organizationId,
  }]);

  return await prisma.transaction.findMany({
    where: {
      tenancy: {
        unit: {
          property: {
            organizationId,
          },
        },
      },
      type: TransactionType.REAL,
    },
    select: {
      id: true,
      amount: true,
      paidAt: true,
      method: true,
      type: true,
      description: true,
      reference: true,
      createdAt: true,
      tenancy: {
        select: {
          tenant: {
            select: {
              name: true,
              phone: true,
              email: true,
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
      },
    },
    orderBy: {
      paidAt: "desc",
    },
  });
}

export const exportPayments = actionClient
  .use(
    authorize({
      payment: ["read"],
    })
  )
  .action(async ({ ctx }) => {
    const payments = await fetchPaymentsWithCaching({
      organizationId: ctx.organization.organizationId,
    });

    // Transform into UI-ready format
    const formatted = payments.map((payment) => {
      const paidAtDate = new Date(payment.paidAt);

      return {
        "Transaction ID": payment.id,
        "Tenant Name": payment.tenancy.tenant.name,
        "Tenant Phone": payment.tenancy.tenant.phone,
        "Tenant Email": payment.tenancy.tenant.email,
        "Property Name": payment.tenancy.unit.property.name,
        "Unit Name": payment.tenancy.unit.name,
        "Amount (Ksh)": payment.amount.toFixed(2),
        "Paid At (Date)": paidAtDate.toISOString().split("T")[0],
        "Paid At (Time)": paidAtDate.toTimeString().split(" ")[0],
        "Payment Method": String(payment.method).replaceAll("_", " "),
        Reference: payment.reference ?? "",
        Description: payment.description ?? "",
        "Created At": payment.createdAt.toISOString().split("T")[0],
      };
    });

    return {
      success: true,
      message: "Payments exported successfully",
      payload: formatted,
      pagination: false,
      logged: false,
    };
  });
