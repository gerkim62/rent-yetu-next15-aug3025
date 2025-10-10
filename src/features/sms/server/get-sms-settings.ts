import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { prisma } from "@/lib/prisma";
import { enrollToCaching } from "@/services/caching/utils";
import "server-only";
import { populateDefaultSmsSettings } from "@/features/sms/server/populate-default-sms-settings";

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

    const settings = await fetchSmsSettingsWithCaching({
      organizationId,
    });

    if (settings.length === 0) {
      // populate default settings
      const settings = await populateDefaultSmsSettings(organizationId);

      return {
        success: true,
        message: "Default SMS settings populated",
        logged: false as const,
        payload: settings,
        pagination: false,
      };
    }

    return {
      success: true,
      message: "SMS settings fetched successfully",
      logged: false as const,
      payload: settings,
      pagination: false,
    };
  });

async function fetchSmsSettingsWithCaching({
  organizationId,
}: {
  organizationId: string;
}) {
  "use cache";
  enrollToCaching({
    model: "SmsSetting",
    orgId: organizationId,
  });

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

  return settings;
}

export { getSmsSettings };
