import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { getActiveTenancyWhereClause } from "@/shared/utils/db";
import { enrollToCaching } from "@/services/caching/utils";
import "server-only";

function hasValidTenancy(t: {
  tenancies: { unit?: { property?: unknown } }[];
}): t is typeof t & {
  tenancies: [
    {
      unit: {
        property: object;
      };
    }
  ];
} {
  return Boolean(
    t.tenancies.length > 0 &&
      t.tenancies[0]?.unit &&
      t.tenancies[0]?.unit?.property
  );
}

const getTenants = actionClient
  .use(
    authorize({
      sms: ["read"],
    })
  )
  .action(async ({ ctx }) => {
    if (!ctx.permitted || !ctx.organization.organizationId) {
      return {
        success: false,
        message: "Unauthorized",
        logged: false,
      };
    }

    const tenants = await fetchTenantsWithCaching({
      organizationId: ctx.organization.organizationId,
    });

    const validTenants = tenants.filter(hasValidTenancy);

    const payload = validTenants
      .map((t) => {
        const tenancy = t.tenancies[0];
        if (!tenancy?.unit || !tenancy?.unit?.property) {
          return null;
        }
        return {
          id: t.id,
          name: t.name,
          property: tenancy.unit.property,
          unit: tenancy.unit,
          email: t.email,
          phone: t.phone,
        };
      })
      .filter((t): t is NonNullable<typeof t> => t !== null);

    return {
      success: true,
      pagination: false,
      logged: false,
      message: "Tenants fetched successfully",
      payload,
    };
  });

async function fetchTenantsWithCaching({
  organizationId,
}: {
  organizationId: string;
}) {
  "use cache";
  enrollToCaching({
    model: "Tenant",
    orgId: organizationId,
  });

  const tenants = await prisma.tenant.findMany({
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
    include: {
      tenancies: {
        where: {
          ...getActiveTenancyWhereClause(),
        },
        include: {
          unit: {
            select: {
              id: true,
              name: true,
              property: { select: { id: true, name: true } },
            },
          },
        },
      },
    },
    orderBy: { name: "asc" },
  });

  return tenants;
}

export default getTenants;
