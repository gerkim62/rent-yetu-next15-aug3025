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
      const properties = await prisma.property.findMany({
        where: {
          organizationId: ctx.organization.organizationId,
        },
        include: {
          units: {
            include: {
              tenancies: {
                include: {
                  tenant: true,
                  payments: {
                    where: {
                      paidAt: {
                        gte: startOfMonth(new Date()),
                        lte: endOfMonth(new Date()),
                      },
                    },
                  },
                },
              },
            },
          },
        },
      });

      after(() => {
        if (ctx.organization) {
          logActivity({
            action: "Fetched properties",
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
        payload: properties,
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
