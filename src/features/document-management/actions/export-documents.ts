"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { enrollToCaching } from "@/services/caching/utils";

async function fetchDocumentsWithCaching({
  organizationId,
}: {
  organizationId: string;
}) {
  "use cache";
  enrollToCaching([
    {
      model: "Document",
      orgId: organizationId,
    },
  ]);

  return prisma.document.findMany({
    where: {
      organization: organizationId,
    },
    select: {
      id: true,
      name: true,
      url: true,
      sizeBytes: true,
      createdAt: true,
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
    orderBy: {
      createdAt: "desc",
    },
  });
}

export const exportDocuments = actionClient
  .use(
    authorize({
      document: ["read"],
    })
  )
  .action(async ({ ctx }) => {
    const documents = await fetchDocumentsWithCaching({
      organizationId: ctx.organization.organizationId,
    });

    // Transform into CSV-friendly format
    const formatted = documents.map((doc) => {
      const isoString = doc.createdAt.toISOString();
      const [date, timeWithMs] = isoString.split("T");
      const time = timeWithMs ? timeWithMs.split(".")[0] : "";

      return {
        "Document ID": doc.id,
        "Document Name": doc.name,
        "Document URL": doc.url,
        "Tenant Name": doc.tenant?.name || "",
        "Tenant Phone": doc.tenant?.phone || "",
        "Tenant Email": doc.tenant?.email || "",
        "Uploaded By": doc.uploadedBy.name,
        "Uploader Email": doc.uploadedBy.email,
        "File Size (bytes)": doc.sizeBytes,
        "Upload Date": date,
        "Upload Time": time,
      };
    });

    return {
      success: true,
      message: "Documents exported successfully",
      payload: formatted,
      pagination: false,
      logged: false,
    };
  });
