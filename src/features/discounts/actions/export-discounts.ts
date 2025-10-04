"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { enrollToCaching } from "@/services/caching/utils";
import { TransactionType } from "@prisma/client";

async function fetchDiscountsWithCaching({
  organizationId,
}: {
  organizationId: string;
}) {
  "use cache";
  enrollToCaching({
    model: "Transaction",
    orgId: organizationId,
  });
  enrollToCaching({
    model: "Tenancy",
    orgId: organizationId,
  });
  enrollToCaching({
    model: "Tenant",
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

  return await prisma.transaction.findMany({
    where: {
      type: TransactionType.VIRTUAL,
      tenancy: {
        unit: {
          property: {
            organizationId,
          },
        },
      },
    },
    select: {
      id: true,
      amount: true,
      paidAt: true,
      method: true,
      description: true,
      reference: true,
      type: true,
      createdAt: true,
      updatedAt: true,
      tenancy: {
        select: {
          id: true,
          tenant: {
            select: {
              id: true,
              name: true,
              phone: true,
              email: true,
            },
          },
          unit: {
            select: {
              id: true,
              name: true,
              property: {
                select: {
                  id: true,
                  name: true,
                  location: true,
                },
              },
            },
          },
        },
      },
    },
    orderBy: { paidAt: "desc" },
  });
}

export const exportDiscounts = actionClient
  .use(
    authorize({
      discount: ["read"],
    })
  )
  .action(async ({ ctx }) => {
    const discounts = await fetchDiscountsWithCaching({
      organizationId: ctx.organization.organizationId,
    });

    // Transform into export format
    const formatted = discounts.map((discount) => {
      return {
        "Discount ID": discount.id,
        "Tenant ID": discount.tenancy.tenant.id,
        "Tenant Name": discount.tenancy.tenant.name,
        "Tenant Phone": discount.tenancy.tenant.phone,
        "Tenant Email": discount.tenancy.tenant.email,
        "Unit ID": discount.tenancy.unit.id,
        "Unit Name": discount.tenancy.unit.name,
        "Property ID": discount.tenancy.unit.property.id,
        "Property Name": discount.tenancy.unit.property.name,
        "Property Location": discount.tenancy.unit.property.location,
        "Amount (Ksh)": discount.amount.toFixed(2),
        "Applied At": new Date(discount.paidAt).toISOString().split("T")[0],
        Method: discount.method.replace(/_/g, " "),
        Description: discount.description || "-",
        Reference: discount.reference || "-",
        Type: discount.type,
        "Created At": new Date(discount.createdAt).toISOString().split("T")[0],
        "Updated At": new Date(discount.updatedAt).toISOString().split("T")[0],
      };
    });

    return {
      success: true,
      message: "Discounts exported successfully",
      payload: formatted,
      pagination: false,
      logged: false,
    };
  });
