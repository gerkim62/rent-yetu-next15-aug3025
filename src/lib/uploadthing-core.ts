import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { auth } from "./auth";

const f = createUploadthing();

const authMiddleware = async () => {
  const session = await auth.api.getSession({
    headers: await import("next/headers").then(m => m.headers()),
  });

  if (!session) {
    throw new UploadThingError("Unauthorized");
  }

  return { userId: session.user.id };
};

// FileRouter for your app, can contain multiple FileRoutes
export const ourFileRouter = {
  // Define as many FileRoutes as you like, each with a unique routeSlug
  imageUploader: f({ image: { maxFileSize: "4MB" } })
    // Set permissions and file types for this FileRoute
    .middleware(authMiddleware)
    .onUploadComplete(async ({ metadata, file }) => {
      // This code RUNS ON YOUR SERVER after upload
      console.log("Upload complete for userId:", metadata.userId);

      console.log("file url", file.ufsUrl);

      // !!! Whatever is returned here is sent to the clientside `onClientUploadComplete` callback
      return { uploadedBy: metadata.userId };
    }),

  // Document uploader for various file types
  documentUploader: f({
    // Documents
    "application/pdf": { maxFileSize: "16MB" },
    "application/msword": { maxFileSize: "16MB" },
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": {
      maxFileSize: "16MB",
    },
    "application/vnd.ms-excel": { maxFileSize: "16MB" },
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": {
      maxFileSize: "16MB",
    },
    "application/vnd.ms-powerpoint": { maxFileSize: "16MB" },
    "application/vnd.openxmlformats-officedocument.presentationml.presentation":
      {
        maxFileSize: "16MB",
      },
    "application/rtf": { maxFileSize: "16MB" },
    "application/vnd.oasis.opendocument.text": { maxFileSize: "16MB" },
    "application/vnd.oasis.opendocument.spreadsheet": { maxFileSize: "16MB" },
    "application/vnd.oasis.opendocument.presentation": { maxFileSize: "16MB" },

    // Text files
    "text/plain": { maxFileSize: "4MB" },
    "text/csv": { maxFileSize: "4MB" },
    "application/json": { maxFileSize: "4MB" },
    "application/xml": { maxFileSize: "4MB" },
    "text/xml": { maxFileSize: "4MB" },

    // Images
    "image/png": { maxFileSize: "4MB" },
    "image/jpeg": { maxFileSize: "4MB" },
    "image/gif": { maxFileSize: "4MB" },
    "image/bmp": { maxFileSize: "4MB" },
    "image/tiff": { maxFileSize: "4MB" },
    "image/webp": { maxFileSize: "4MB" },
    "image/svg+xml": { maxFileSize: "4MB" },

    // Archives
    "application/zip": { maxFileSize: "16MB" },
  })
    .middleware(authMiddleware)
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Document upload complete for userId:", metadata.userId);
      console.log("file url", file.ufsUrl);

      return {
        uploadedBy: metadata.userId,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
      };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
