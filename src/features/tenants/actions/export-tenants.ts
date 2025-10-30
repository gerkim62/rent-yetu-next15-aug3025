"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { enrollToCaching } from "@/services/caching/utils";
import { getAccountBalances } from "@/shared/server/account-balance";
import { getActiveTenancyWhereClause, getActiveRentWhereClause } from "@/shared/utils/db";

async function fetchTenantsWithCaching({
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
          ...getActiveTenancyWhereClause(),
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
                where: getActiveRentWhereClause(),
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

export const exportTenants = actionClient
  .use(
    authorize({
      tenant: ["read"],
    })
  )
  .action(async ({ ctx }) => {
    const tenants = await fetchTenantsWithCaching({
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
      const activeTenancy = tenant.tenancies[0];
      const lastPayment = activeTenancy?.rentPayments[0];
      const currentRent = activeTenancy?.unit.rentHistory[0]?.amount ?? 0;
      const balance = activeTenancy?.id ? balances[activeTenancy.id] : null;

      return {
        "Tenant ID": tenant.id,
        "Tenant Name": tenant.name,
        Phone: tenant.phone,
        Email: tenant.email,
        "Property Name": activeTenancy?.unit.property.name ?? "",
        "Unit Name": activeTenancy?.unit.name ?? "",
        "Monthly Rent (Ksh)": currentRent.toFixed(2),
        "Balance (Ksh)": (balance?.balance ?? 0).toFixed(2),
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
