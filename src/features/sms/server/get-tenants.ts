import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { getActiveTenancyWhereClause } from "@/shared/utils/db";
import "server-only";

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

    const tenants = await prisma.tenant.findMany({
      where: {
        tenancies: {
          some: {
            unit: {
              property: {
                organizationId: ctx.organization.organizationId,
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

    return {
      success: true,
      pagination: false,
      logged: false,
      message: "Tenants fetched successfully",
      payload: tenants
        .map((t) => ({
          id: t.id,
          name: t.name,
          property: t.tenancies[0]?.unit.property,
          unit: t.tenancies[0]?.unit,
          email: t.email,
          phone: t.phone,
        }))
        .filter((t) => t.property && t.unit),
    };
  });
export default getTenants;
