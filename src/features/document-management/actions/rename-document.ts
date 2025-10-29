"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { purgeCache } from "@/services/caching/utils";
import { logActivity } from "@/shared/server/logging";

const Schema = z.object({
  documentId: z.number(),
  name: z.string().min(1, "Name is required"),
});

export const renameDocument = actionClient
  .inputSchema(Schema)
  .use(
    authorize(
      {
        document: ["manage"],
      },
      { showForbiddenPage: true }
    )
  )
  .action(async ({ parsedInput: { documentId, name }, ctx }) => {
    try {
      const organizationId = ctx.organization.organizationId;

      // Check if document exists and belongs to organization
      const existingDocument = await prisma.document.findFirst({
        where: {
          id: documentId,
          organization: organizationId,
        },
      });

      if (!existingDocument) {
        return {
          success: false as const,
          message: "Document not found",
          logged: false as const,
          pagination: false as const,
        };
      }

      // Update the document name
      const updatedDocument = await prisma.document.update({
        where: { id: documentId },
        data: { name },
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

      await logActivity({
        action: `Update Document '${existingDocument.name}' (#${existingDocument.id}) Renamed to '${name}'`,
        entityType: "Document",
        entityId: existingDocument.id.toString(),
        status: "SUCCEEDED",
        userId: ctx.organization.user.id,
        organizationId: organizationId,
        metadata: {
          oldName: existingDocument.name,
          newName: name,
          documentId: existingDocument.id,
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
        message: "Document renamed successfully",
        logged: true as const,
        payload: updatedDocument,
        pagination: false as const,
      };
    } catch (error) {
      console.error("Error renaming document:", error);
      return {
        success: false as const,
        message: "Failed to rename document",
        logged: false as const,
        pagination: false as const,
      };
    }
  });

export default renameDocument;
