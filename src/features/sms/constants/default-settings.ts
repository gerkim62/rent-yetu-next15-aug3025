import {
  TEMPLATE_VARIABLES,
  TemplateEvent,
} from "@/features/sms/constants/template-variables";
import { validateTemplateContent } from "@/features/sms/utils";
import { SmsSetting, SmsTemplate } from "@prisma/client";

export type SmsSettingWithTemplate = Omit<
  SmsSetting,
  "id" | "organizationId" | "templateId" | "createdAt" | "updatedAt"
> & {
  template: Omit<
    SmsTemplate,
    "id" | "organizationId" | "createdAt" | "updatedAt" | "event"
  > & {
    content: string;
  };
  event: TemplateEvent;
};

export const SMS_SETTINGS_WITH_TEMPLATES: SmsSettingWithTemplate[] = [
  {
    title: "Welcome Message",
    description:
      "Automatically send a welcome message to new tenants when they are added.",
    enabled: true,
    key: "new_tenancy_sms_to_tenant",
    template: {
      name: "Tenant Welcome Message",
      content: `Hi [TenantName], welcome to [PropertyName]! We're glad to have you with us.`,
    },
    event: "new_tenant",
  },
  {
    title: "Payment Added Notification",
    description:
      "Notify tenants via SMS when a new payment is added to their account.",
    enabled: true,
    key: "payment_recorded_sms_to_tenant",
    template: {
      name: "Payment Added Notification",
      content: `Hi [TenantName], a payment of [PaymentAmount] has been added to your account. Thank you!`,
    },
    event: "payment_added",
  },
  {
    title: "Online Payment Receipt",
    description:
      "Send an SMS receipt to tenants after they make an online payment.",
    enabled: true,
    key: "online_payment_sms_to_tenant",
    template: {
      name: "Online Payment Receipt",
      content: `Hi [TenantName], we've received your online payment of [PaymentAmount]. Receipt #[TransactionCode].`,
    },
    event: "online_payment",
  },
  {
    title: "Move-out Notification",
    description:
      "Automatically notify tenants via SMS when they are removed from a property.",
    enabled: true,
    key: "move_out_sms_to_tenant",
    template: {
      name: "Move-out Notification",
      content: `Hi [TenantName], your move-out from [PropertyName] [UnitName] is recorded for [MoveOutDate]. Thank you for staying with us`,
    },
    event: "move_out",
  },
  {
    title: "Rent Change Notification",
    description:
      "Inform tenants via SMS when there is a change in their rent amount.",
    enabled: true,
    key: "rent_change_sms_to_tenant",
    template: {
      name: "Rent Change Notification",
      content: `Hi [TenantName], rent for [UnitName] in [PropertyName] has been updated to [NewRentAmount] starting [EffectiveDate].`,
    },
    event: "rent_change",
  },
] as const;

// validate placeholders in the templates above whenever they are edited
SMS_SETTINGS_WITH_TEMPLATES.forEach((setting) => {
  validateTemplateContent({
    content: setting.template.content,
    shouldThrow: true,
    validVariables:
      TEMPLATE_VARIABLES.find((v) => v.event === setting.event)?.placeholders ||
      [],
  });
});
