import "server-only";
import { UTApi } from "uploadthing/server";

export const utapi = new UTApi();

export const deleteFileFromUploadthing = async (fileKey: string) => {
  await utapi.deleteFiles(fileKey);
};
