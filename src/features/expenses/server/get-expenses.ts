import { logActivity } from "@/shared/server/logging";
import { prisma } from "@/lib/prisma";
import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { enrollToCaching } from "@/services/caching/utils";
import { after } from "next/server";
import "server-only";
import { Prisma } from "@prisma/client";
import { createPaginationMeta } from "@/shared/utils/pagination";
import {
  getExpensesSchema,
  type GetExpensesInput,
} from "../schemas/get-expenses";

type ExpenseWithRelations = Prisma.ExpenseGetPayload<{
  include: {
    addedBy: {
      select: {
        id: true;
        name: true;
        email: true;
      };
    };
    affectedProperties: {
      select: {
        id: true;
        name: true;
      };
    };
    affectedUnits: {
      select: {
        id: true;
        name: true;
        property: {
          select: {
            id: true;
            name: true;
          };
        };
      };
    };
  };
}>;

type OrgMember = {
  id: string;
  name: string;
};

export const getExpenses = actionClient
  .inputSchema(getExpensesSchema)
  .use(
    authorize({
      expense: ["read"],
    })
  )
  .action(async ({ ctx, parsedInput }) => {
    if (!ctx.permitted) {
      after(() => {
        logActivity({
          action: "Tried to access expenses without permission",
          status: "UNAUTHORIZED",
          entityType: "Expense",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "You do not have permission to view expenses.",
        logged: true,
      };
    }

    if (!ctx.organization?.organizationId) {
      after(() => {
        logActivity({
          action: "Tried to access expenses without active organization",
          status: "UNAUTHORIZED",
          entityType: "Expense",
          metadata: ctx,
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "No organization found. Unable to fetch expenses.",
        logged: true,
      };
    }

    try {
      const { expenses, count, orgMembers } =
        await fetchExpensesAndMembersWithCaching({
          organizationId: ctx.organization.organizationId,
          filters: parsedInput,
        });

      return {
        success: true,
        message: "Expenses fetched successfully.",
        payload: { expenses, orgMembers },
        pagination: createPaginationMeta({
          page: parsedInput.page,
          limit: parsedInput.limit,
          total: count,
        }),
        logged: false,
      };
    } catch (error) {
      console.error("Error fetching expenses:", error);
      after(() => {
        logActivity({
          action: "Failed to retrieve expenses list due to database error",
          status: "FAILED",
          entityType: "Expense",
          metadata: {
            ...ctx,
            filters: parsedInput,
            error: error instanceof Error ? error.message : String(error),
          },
          organizationId: ctx.organization?.organizationId || null,
          userId: ctx.organization?.userId || null,
        });
      });
      return {
        success: false,
        message: "Failed to fetch expenses",
        logged: true,
      };
    }
  });

async function fetchExpensesAndMembersWithCaching({
  organizationId,
  filters,
}: {
  organizationId: string;
  filters: GetExpensesInput;
}): Promise<{
  expenses: ExpenseWithRelations[];
  count: number;
  orgMembers: OrgMember[];
}> {
  "use cache";
  enrollToCaching({
    model: "Expense",
    orgId: organizationId,
  });

  const where: Prisma.ExpenseWhereInput = {
    organizationId,
  };

  if (filters.q) {
    where.description = {
      contains: filters.q,
      mode: "insensitive",
    };
  }

  if (filters.addedById) {
    where.addedById = filters.addedById;
  }

  const [expenses, count, orgMembers] = await Promise.all([
    prisma.expense.findMany({
      where,
      take: filters.limit,
      skip: (filters.page - 1) * filters.limit,
      include: {
        addedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        affectedProperties: {
          select: {
            id: true,
            name: true,
          },
        },
        affectedUnits: {
          select: {
            id: true,
            name: true,
            property: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        date: "desc",
      },
    }),
    prisma.expense.count({
      where: {
        organizationId: organizationId,
      },
    }),
    fetchOrgMembersWithCaching({ organizationId }),
  ]);

  return { expenses, count, orgMembers };
}

async function fetchOrgMembersWithCaching({
  organizationId,
}: {
  organizationId: string;
}): Promise<OrgMember[]> {
  "use cache";
  enrollToCaching({
    model: "User",
    orgId: organizationId,
  });

  const members = await prisma.member.findMany({
    where: {
      organizationId,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: {
      user: {
        name: "asc",
      },
    },
  });

  return members.map((member) => ({
    id: member.user.id,
    name: member.user.name,
  }));
}
