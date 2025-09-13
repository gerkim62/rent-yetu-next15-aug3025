import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import "server-only";
import { prisma } from "@/lib/prisma";
import { after } from "next/server";
import { logActivity } from "@/features/shared/helpers/logging";
import { endOfMonth, startOfMonth } from "date-fns";

export const getProperties = actionClient
  .use(
    authorize({
      property: ["read"],
    })
  )
  .action(async ({ ctx }) => {
    if (!ctx.permitted) {
      after(() => {
        logActivity({
          action: "Tried to access properties without permission",
          status: "UNAUTHORIZED",
          entityType: "Property",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "You do not have permission to view properties.",
        logged: true,
      };
    }

    if (!ctx.organization?.organizationId) {
      after(() => {
        logActivity({
          action: "Tried to access properties without active organization",
          status: "UNAUTHORIZED",
          entityType: "Property",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "No organization found. Unable to fetch properties.",
        logged: true,
      };
    }

    try {
      const now = new Date();
      const properties = await prisma.property.findMany({
        where: {
          organizationId: ctx.organization.organizationId,
        },
        select: {
          id: true,
          name: true,
          location: true,
          createdAt: true,
          _count: {
            select: {
              units: true,
            },
          },
          units: {
            select: {
              id: true,
              tenancies: {
                where: {
                  removedAt: null,
                },
                select: {
                  id: true,
                  transactions: {
                    where: {
                      paidAt: {
                        gte: startOfMonth(now),
                        lte: endOfMonth(now),
                      },
                    },
                    select: {
                      amount: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

      // Transform into UI-ready format
      const formatted = properties.map((p) => {
        const totalUnits = p._count.units;
        const activeTenancies = p.units.reduce(
          (sum, u) => sum + u.tenancies.length,
          0
        );
        const monthlyRevenue = p.units.reduce(
          (sum, u) =>
            sum +
            u.tenancies.reduce(
              (tSum, t) =>
                tSum + t.transactions.reduce((pSum, pay) => pSum + pay.amount, 0),
              0
            ),
          0
        );

        return {
          id: p.id,
          name: p.name,
          location: p.location,
          createdAt: p.createdAt,
          totalUnits,
          activeTenancies,
          monthlyRevenue,
        };
      });

      const propertyCount = properties.length;
      after(() => {
        if (ctx.organization) {
          logActivity({
            action: `Fetched ${propertyCount} properties`,
            status: "SUCCEEDED",
            entityType: "Property",
            metadata: ctx,
            organizationId: ctx.organization.organizationId,
            userId: ctx.organization.userId,
          });
        }
      });

      return {
        success: true,
        message: "Properties fetched successfully.",
        payload: formatted,
        pagination: false,
        logged: true,
      };
    } catch (error) {
      console.error("Error fetching properties:", error);
      after(() => {
        logActivity({
          action: "Failed to fetch properties",
          status: "FAILED",
          entityType: "Property",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "Failed to fetch properties",
        logged: true,
      };
    }
  });
