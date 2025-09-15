import "server-only";

import { prisma } from "@/lib/prisma";
import { getActiveMember } from "@/lib/cached-auth-fns";

interface GetRentHistoryParams {
  propertyId: number;
  unitIds?: number[];
  page?: number;
  pageSize?: number;
}

export async function getRentHistory({
  propertyId,
  unitIds,
  page = 1,
  pageSize = 20,
}: GetRentHistoryParams) {
  const member = await getActiveMember();

  if (!member?.organizationId) {
    throw new Error("No active organization found");
  }

  const where = {
    unit: {
      propertyId,
      property: { organizationId: member.organizationId },
      ...(unitIds && unitIds.length ? { id: { in: unitIds } } : {}),
    },
  };

  const [items, total] = await Promise.all([
    prisma.rent.findMany({
      where,
      include: {
        unit: {
          select: { id: true, name: true, propertyId: true },
        },
      },
      orderBy: { validFrom: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.rent.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page,
      pageSize,
      total,
      pageCount: Math.ceil(total / pageSize),
    },
  };
}
