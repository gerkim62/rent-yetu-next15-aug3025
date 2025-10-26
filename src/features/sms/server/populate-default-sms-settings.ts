import { prisma } from "@/lib/prisma";
import { SMS_SETTINGS_WITH_TEMPLATES } from "../constants/default-settings";
import { purgeCache } from "@/services/caching/utils";
import "server-only";

export async function populateDefaultSmsSettings(organizationId: string) {
  console.log(
    "Populating default SMS settings for organization:",
    organizationId
  );
  const result = await prisma.$transaction(async (tx) => {
   return Promise.all(
     SMS_SETTINGS_WITH_TEMPLATES.map(async (setting) => {
       const template = await tx.smsTemplate.upsert({
         where: {
           name_organizationId: {
             name: setting.template.name,
             organizationId,
           },
         },
         update: {},
         create: {
           name: setting.template.name,
           content: setting.template.content,
           organizationId,
           event: setting.event,
         },
       });

       return tx.smsSetting.upsert({
         where: {
           title_organizationId: { title: setting.title, organizationId },
         },
         update: {},
         create: {
           title: setting.title,
           description: setting.description,
           enabled: setting.enabled,
           key: setting.key,
           templateId: template.id,
           organizationId,
         },
         include: { template: true },
       });
     })
   );
  });

  console.log(
    "Default SMS settings population result:",
    JSON.stringify(result)
  );

  purgeCache([
    {
      model: "SmsTemplate",
      orgId: organizationId,
      mode: "swr" as const,
    },
    {
      model: "SmsSetting",
      orgId: organizationId,
      mode: "swr" as const,
    },
  ]);

  return result;
}
