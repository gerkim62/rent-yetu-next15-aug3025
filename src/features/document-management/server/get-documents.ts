import actionClient from "@/lib/safe-action";
import "server-only";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { createPaginationMeta } from "@/shared/utils/pagination";
import { enrollToCaching } from "@/services/caching/utils";
import z from "zod";
import { Prisma } from "@prisma/client";

const Schema = z.object({
  page: z.number().int().min(1).catch(1),
  limit: z.number().int().min(1).max(100).catch(10),
  q: z.string().catch(""),
  tenantId: z.number().optional(),
  dateFrom: z.date().optional(),
  dateTo: z.date().optional(),
});

export const getDocuments = actionClient
  .inputSchema(Schema)
  .use(
    authorize(
      {
        document: ["read"],
      },
      { showForbiddenPage: true }
    )
  )
  .action(
    async ({
      parsedInput: { page, limit, q, tenantId, dateFrom, dateTo },
      ctx,
    }) => {
      try {
        const organizationId = ctx.organization.organizationId;
        console.log("DEBUG: organizationId", organizationId);

        const { documents, count, tenantOptions, totalStats } =
          await fetchDocumentsWithCaching({
            organizationId,
            page,
            limit,
            searchQuery: q,
            tenantId,
            dateFrom,
            dateTo,
          });

        console.log(
          "DEBUG: fetched documents count",
          documents.length,
          "total count",
          count
        );

        return {
          success: true as const,
          message: "Documents fetched successfully",
          logged: false as const,
          payload: documents,
          pagination: createPaginationMeta({ page, limit, total: count }),
          stats: totalStats,
          tenantOptions: tenantOptions.map((t) => ({
            id: t.id,
            label: t.name,
            phone: t.phone,
            email: t.email || undefined,
          })),
        };
      } catch (error) {
        console.error("Error fetching documents:", error);
        return {
          success: false as const,
          message: "Failed to fetch documents",
          logged: false as const,
        };
      }
    }
  );

export default getDocuments;

async function fetchDocumentsWithCaching({
  organizationId,
  page,
  limit,
  searchQuery,
  tenantId,
  dateFrom,
  dateTo,
}: {
  organizationId: string;
  page: number;
  limit: number;
  searchQuery: string;
  tenantId?: number;
  dateFrom?: Date;
  dateTo?: Date;
}) {
  "use cache";
  enrollToCaching({
    model: "Document",
    orgId: organizationId,
  });

  // Build where clause
  const whereClause: Prisma.DocumentWhereInput = {};

  if (searchQuery) {
    whereClause.OR = [
      {
        name: {
          contains: searchQuery,
          mode: "insensitive",
        },
      },
      {
        tenant: {
          name: {
            contains: searchQuery,
            mode: "insensitive",
          },
        },
      },
      {
        tenant: {
          phone: {
            contains: searchQuery,
            mode: "insensitive",
          },
        },
      },
      {
        tenant: {
          email: {
            contains: searchQuery,
            mode: "insensitive",
          },
        },
      },
      {
        tenant: {
          emergencyContact: {
            contains: searchQuery,
            mode: "insensitive",
          },
        },
      },
      {
        uploadedBy: {
          name: {
            contains: searchQuery,
            mode: "insensitive",
          },
        },
      },
      {
        uploadedBy: {
          email: {
            contains: searchQuery,
            mode: "insensitive",
          },
        },
      },
    ];
  }

  if (tenantId) {
    whereClause.tenantId = tenantId;
  }

  if (dateFrom || dateTo) {
    whereClause.createdAt = {};
    if (dateFrom) whereClause.createdAt.gte = dateFrom;
    if (dateTo) whereClause.createdAt.lte = dateTo;
  }

  // Fetch documents with pagination
  const [documents, totalCount] = await Promise.all([
    prisma.document
      .findMany({
        take: limit,
        skip: (page - 1) * limit,
        orderBy: { createdAt: "desc" },
        where: whereClause,
        include: {
          tenant: {
            select: {
              id: true,
              name: true,
              phone: true,
              email: true,
              emergencyContact: true,
            },
          },
          uploadedBy: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      })
      .then((docs) =>
        docs.map((doc) => ({
          ...doc,
          tenant: doc.tenant
            ? {
                ...doc.tenant,
                email: doc.tenant.email || undefined,
                emergencyContact: doc.tenant.emergencyContact || undefined,
              }
            : null,
        }))
      ),
    prisma.document.count({ where: whereClause }),
  ]);

  // Calculate total stats (for all documents in organization)
  const totalStats = await calculateTotalStats(organizationId);

  // Get tenant options for the add modal
  const tenantOptions = await fetchTenantOptionsWithCaching({
    organizationId,
  });

  return {
    documents,
    count: totalCount,
    tenantOptions,
    totalStats,
  };
}

async function calculateTotalStats(organizationId: string) {
  "use cache";
  enrollToCaching({
    model: "Document",
    orgId: organizationId,
  });

  const [totalDocuments, totalSize, uniqueUsers, uniqueTenants] =
    await Promise.all([
      prisma.document.count({
        where: { organization: organizationId },
      }),
      prisma.document.aggregate({
        where: { organization: organizationId },
        _sum: { sizeBytes: true },
      }),
      prisma.document.findMany({
        where: { organization: organizationId },
        select: { uploadedById: true },
        distinct: ["uploadedById"],
      }),
      prisma.document.findMany({
        where: { organization: organizationId },
        select: { tenantId: true },
        distinct: ["tenantId"],
      }),
    ]);

  return {
    totalDocuments,
    totalStorage: totalSize._sum.sizeBytes || 0,
    uploadingUsers: uniqueUsers.length,
    activeTenants: uniqueTenants.filter((t) => t.tenantId).length,
  };
}

export async function fetchTenantOptionsWithCaching({
  organizationId,
}: {
  organizationId: string;
}) {
  "use cache";
  enrollToCaching({
    model: "Tenant",
    orgId: organizationId,
  });

  const tenantOptions = await prisma.tenant.findMany({
    where: {
      tenancies: {
        some: {
          unit: {
            property: { organizationId },
          },
        },
      },
    },
    select: {
      id: true,
      name: true,
      phone: true,
      email: true,
    },
    orderBy: { name: "asc" },
  });

  return tenantOptions;
}