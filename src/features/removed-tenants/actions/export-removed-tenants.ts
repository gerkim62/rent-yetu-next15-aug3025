"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { enrollToCaching } from "@/services/caching/utils";
import { getAccountBalances } from "@/shared/server/account-balance";

async function fetchRemovedTenantsWithCaching({
  organizationId,
}: {
  organizationId: string;
}) {
  "use cache";
  enrollToCaching([
    {
      model: "Tenant",
      orgId: organizationId,
    },
  ]);

  return prisma.tenant.findMany({
    where: {
      tenancies: {
        some: {
          removedAt: { not: null },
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
          removedAt: { not: null },
          unit: {
            property: {
              organizationId,
            },
          },
        },
        select: {
          id: true,
          assignedAt: true,
          removedAt: true,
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
          rentPayments: {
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

export const exportRemovedTenants = actionClient
  .use(
    authorize({
      tenant: ["read"],
    })
  )
  .action(async ({ ctx }) => {
    const tenants = await fetchRemovedTenantsWithCaching({
      organizationId: ctx.organization.organizationId,
    });

    // Get all tenancy IDs for balance calculation
    const tenancyIds = tenants
      .map((tenant) => tenant.tenancies[0]?.id)
      .filter((id): id is number => id !== undefined);

    // Get accurate balances using the proper calculation
    const balances = await getAccountBalances({ tenancyIds });

    // Transform into UI-ready format
    const formatted = tenants.map((tenant) => {
      const tenancy = tenant.tenancies[0];
      const lastPayment = tenancy?.rentPayments[0];
      const rentAmount = tenancy?.unit.rentHistory[0]?.amount ?? 0;
      const balance = tenancy?.id ? balances[tenancy.id] : null;

      return {
        "Tenant ID": tenant.id,
        "Tenant Name": tenant.name,
        Phone: tenant.phone,
        Email: tenant.email,
        "Property Name": tenancy?.unit.property.name ?? "",
        "Unit Name": tenancy?.unit.name ?? "",
        "Monthly Rent (Ksh)": rentAmount.toFixed(2),
        "Final Balance (Ksh)": (balance?.balance ?? 0).toFixed(2),
        "Balance Status":
          (balance?.balance ?? 0) > 0
            ? "Arrears"
            : (balance?.balance ?? 0) < 0
              ? "Advance"
              : "Paid",
        "Last Payment Amount (Ksh)": lastPayment?.amount.toFixed(2) ?? "",
        "Last Payment Date": lastPayment?.paidAt
          ? lastPayment.paidAt.toISOString().split("T")[0]
          : "",
        "Last Payment Method": lastPayment?.method
          ? String(lastPayment.method).replaceAll("_", " ")
          : "",
        "Last Payment Reference": lastPayment?.reference ?? "",
        "Tenancy Start Date": tenancy?.assignedAt
          ? tenancy.assignedAt.toISOString().split("T")[0]
          : "",
        "Removal Date": tenancy?.removedAt
          ? tenancy.removedAt.toISOString().split("T")[0]
          : "",
        "Created At": tenant.createdAt.toISOString().split("T")[0],
      };
    });

    return {
      success: true,
      message: "Removed tenants exported successfully",
      payload: formatted,
      pagination: false,
      logged: false,
    };
  });
