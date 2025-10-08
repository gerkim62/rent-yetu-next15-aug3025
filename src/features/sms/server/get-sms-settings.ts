import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import "server-only";

const getSmsSettings = actionClient
  .use(
    authorize(
      {
        sms: ["manage"],
      },
      { showForbiddenPage: true }
    )
  )
  .action(async ({ ctx }) => {
    const organizationId = ctx.organization?.organizationId;

    // Fetch SMS settings from the database or another source
    const settings = await prisma.smsSetting.findMany({
      where: {
        organizationId,
      },
      include: {
        template: true,
      },
      orderBy: {
        // just to have a consistent order
        title: "asc",
      },
    });

    return {
      success: true,
      message: "SMS settings fetched successfully",
      logged: false as const,
      payload: settings,
      pagination: false,
    };
  });

export { getSmsSettings };
