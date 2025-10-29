"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { z } from "zod";
import { deleteFileFromUploadthing } from "@/lib/uploadthing-server";
import { after } from "next/server";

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
  .action(async ({ parsedInput: { fileKey } }) => {
    try {
      // Delete from UploadThing
      after(async () => {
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
