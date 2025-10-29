"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { purgeCache } from "@/services/caching/utils";
import z from "zod";

const Schema = z.object({
  name: z.string().min(1, "Document name is required"),
  tenantId: z.number().optional(),
  fileUrl: z.string().url("File URL is required"),
  fileKey: z.string().min(1, "File key is required"),
  fileName: z.string().min(1, "File name is required"),
  fileSize: z.number().min(1, "File size is required"),
  fileType: z.string().min(1, "File type is required"),
});

export const createDocument = actionClient
  .inputSchema(Schema)
  .use(
    authorize(
      {
        document: ["manage"],
      },
      { showForbiddenPage: true }
    )
  )
  .action(
    async ({
      parsedInput: { name, tenantId, fileUrl, fileKey, fileSize },
      ctx,
    }) => {
      try {
        const organizationId = ctx.organization.organizationId;
        const userId = ctx.organization.user.id;

        // Create the document record in the database
        const document = await prisma.document.create({
          data: {
            name,
            organization: organizationId,
            ...(tenantId && { tenantId }),
            sizeBytes: fileSize,
            uploadedById: userId,
            key: fileKey,
            url: fileUrl,
            storageProvider: "UPLOADTHING",
          },
          include: {
            tenant: {
              select: {
                id: true,
                name: true,
                phone: true,
                email: true,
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
        });

        // Purge cache for documents
        purgeCache({
          model: "Document",
          orgId: organizationId,
          mode: "immediate",
        });

        return {
          success: true as const,
          message: "Document uploaded successfully",
          logged: false as const,
          payload: document,
          pagination: false as const,
        };
      } catch (error) {
        console.error("Error creating document:", error);
        return {
          success: false as const,
          message: "Failed to create document",
          logged: false as const,
          pagination: false as const,
        };
      }
    }
  );

export default createDocument;
