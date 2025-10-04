"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { enrollToCaching } from "@/services/caching/utils";

async function fetchTenantsWithCaching({
  organizationId,
}: {
  organizationId: string;
}) {
  "use cache";
  enrollToCaching([{
    model: "Tenant",
    orgId: organizationId,
  }]);

  return await prisma.tenant.findMany({
    where: {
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
      id: true,
      name: true,
      phone: true,
      email: true,
      createdAt: true,
      tenancies: {
        where: {
          removedAt: null,
          unit: {
            property: {
              organizationId,
            },
          },
        },
        select: {
          id: true,
          assignedAt: true,
          unit: {
            select: {
              name: true,
              property: {
                select: {
                  name: true,
                },
              },
              rentHistory: {
                orderBy: {
                  validFrom: "desc",
                },
                take: 1,
                select: {
                  amount: true,
                },
              },
            },
          },
          transactions: {
            orderBy: {
              paidAt: "desc",
            },
            select: {
              amount: true,
              paidAt: true,
              method: true,
              reference: true,
            },
          },
        },
      },
    },
    orderBy: {
      name: "asc",
    },
  });
}

export const exportTenants = actionClient
  .use(
    authorize({
      tenant: ["read"],
    })
  )
  .action(async ({ ctx }) => {
    const now = new Date();

    const tenants = await fetchTenantsWithCaching({
      organizationId: ctx.organization.organizationId,
    });

    // Transform into UI-ready format
    const formatted = tenants.map((tenant) => {
      const activeTenancy = tenant.tenancies[0];
      const lastPayment = activeTenancy?.transactions[0];
      const currentRent = activeTenancy?.unit.rentHistory[0]?.amount ?? 0;

      // Calculate balance: total paid - expected rent
      const totalPaid =
        activeTenancy?.transactions.reduce(
          (sum, transaction) => sum + transaction.amount,
          0
        ) ?? 0;

      // Calculate months since tenancy started
      const monthsSinceTenancy = activeTenancy
        ? Math.floor(
            (now.getTime() - new Date(activeTenancy.assignedAt).getTime()) /
              (1000 * 60 * 60 * 24 * 30)
          )
        : 0;

      const expectedTotal = currentRent * Math.max(monthsSinceTenancy, 1);
      const balance = expectedTotal - totalPaid;

      return {
        "Tenant ID": tenant.id,
        "Tenant Name": tenant.name,
        Phone: tenant.phone,
        Email: tenant.email,
        "Property Name": activeTenancy?.unit.property.name ?? "",
        "Unit Name": activeTenancy?.unit.name ?? "",
        "Monthly Rent (Ksh)": currentRent.toFixed(2),
        "Balance (Ksh)": balance.toFixed(2),
        "Balance Status": balance > 0 ? "Arrears" : balance < 0 ? "Advance" : "Paid",
        "Last Payment Amount (Ksh)": lastPayment?.amount.toFixed(2) ?? "",
        "Last Payment Date": lastPayment?.paidAt
          ? lastPayment.paidAt.toISOString().split("T")[0]
          : "",
        "Last Payment Method": lastPayment?.method
          ? String(lastPayment.method).replaceAll("_", " ")
          : "",
        "Last Payment Reference": lastPayment?.reference ?? "",
        "Tenancy Status": activeTenancy ? "Active" : "Inactive",
        "Tenancy Start Date": activeTenancy?.assignedAt
          ? activeTenancy.assignedAt.toISOString().split("T")[0]
          : "",
        "Created At": tenant.createdAt.toISOString().split("T")[0],
      };
    });

    return {
      success: true,
      message: "Tenants exported successfully",
      payload: formatted,
      pagination: false,
      logged: false,
    };
  });
