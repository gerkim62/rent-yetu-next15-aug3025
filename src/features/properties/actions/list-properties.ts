import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { getPropertiesSchema } from "../schemas/get-properties";
import { prisma } from "@/lib/prisma";

export const listProperties = actionClient
  .use(
    authorize({
      property: ["read"],
    })
  )
  .inputSchema(getPropertiesSchema)
  .action(async ({ ctx }) => {
    if (!ctx.permitted || !ctx.organization?.organizationId) {
      return {
        success: false as const,
        message: "Unauthorized access",
        logged: false,
      };
    }

    const properties = await prisma.property.findMany({
      where: { organizationId: ctx.organization.organizationId },
      select: { id: true, name: true, location: true },
      orderBy: { name: "asc" },
    });

    return {
      success: true as const,
      message: "Properties loaded",
      payload: properties,
      pagination: false as const,
      logged: false,
    };
  });
