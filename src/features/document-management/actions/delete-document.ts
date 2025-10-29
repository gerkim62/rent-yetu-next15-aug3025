"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { purgeCache } from "@/services/caching/utils";
import { deleteFileFromUploadthing } from "@/lib/uploadthing-server";
import { logActivity } from "@/shared/server/logging";

const Schema = z.object({
  documentId: z.number(),
});

export const deleteDocument = actionClient
  .inputSchema(Schema)
  .use(
    authorize(
      {
        document: ["manage"],
      },
      { showForbiddenPage: true }
    )
  )
  .action(async ({ parsedInput: { documentId }, ctx }) => {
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

      // Delete from storage first
      try {
        await deleteFileFromUploadthing(existingDocument.key);
      } catch (storageError) {
        console.error("Error deleting file from storage:", storageError);
        // Continue with database deletion even if storage deletion fails
      }

      // Delete from database
      await prisma.document.delete({
        where: { id: documentId },
      });

      await logActivity({
        action: `Delete Document '${existingDocument.name}' (#${existingDocument.id}) Deleted document`,
        entityType: "Document",
        entityId: existingDocument.id.toString(),
        status: "SUCCEEDED",
        userId: ctx.organization.user.id,
        organizationId: organizationId,
        metadata: {
          documentName: existingDocument.name,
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
        message: "Document deleted successfully",
        logged: true as const,
        payload: undefined,
        pagination: false as const,
      };
    } catch (error) {
      console.error("Error deleting document:", error);
      return {
        success: false as const,
        message: "Failed to delete document",
        logged: false as const,
        pagination: false as const,
      };
    }
  });

export default deleteDocument;
