"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { z } from "zod";
import { deleteFileFromUploadthing } from "@/lib/uploadthing-server";
import { after } from "next/server";
import { prisma } from "@/lib/prisma";

const Schema = z.object({
  fileKey: z.string(),
});

export const deleteUploadedFile = actionClient
  .inputSchema(Schema)
  .use(
    authorize(
      {
        document: ["manage"],
      },
      { showForbiddenPage: true }
    )
  )
  .action(async ({ parsedInput: { fileKey }, ctx }) => {
    try {
      const organizationId = ctx.organization.organizationId;

      // Check if file exists for a different organization
      const existingDocument = await prisma.document.findFirst({
        where: {
          key: fileKey,
          organization: {
            not: organizationId,
          },
        },
      });

      if (existingDocument) {
        return {
          success: false as const,
          message: "This file cannot be deleted as it belongs to another organization",
          logged: false as const,
          pagination: false as const,
        };
      }

      // Delete from UploadThing
      after(async () => {
        console.log("deleting uploaded file from ut", fileKey);
        await deleteFileFromUploadthing(fileKey);
      });

      return {
        success: true as const,
        message: "File deleted successfully",
        logged: false as const,
        payload: undefined,
        pagination: false as const,
      };
    } catch (error) {
      console.error("Error deleting uploaded file:", error);
      return {
        success: false as const,
        message: "Failed to delete file",
        logged: false as const,
        pagination: false as const,
      };
    }
  });

export default deleteUploadedFile;
