const TEMPLATE_VARIABLES = [
  {
    event: "new_tenant",
    placeholders: ["TenantName", "PropertyName"],
  },
  {
    event: "payment_added",
    placeholders: ["TenantName", "PaymentAmount"],
  },
  {
    event: "online_payment_receipt",
    placeholders: ["TenantName", "PaymentAmount", "TransactionCode"],
  },
  {
    event: "move_out",
    placeholders: ["TenantName", "PropertyName"],
  },
  {
    event: "rent_change",
    placeholders: ["TenantName", "PropertyName", "NewRentAmount", "EffectiveDate"],
  },
] as const;

type TemplateVariableConfig = (typeof TEMPLATE_VARIABLES)[number];
type TemplatePlaceholder = TemplateVariableConfig["placeholders"][number];
type TemplateEvent = TemplateVariableConfig["event"];

const TEMPLATE_PLACEHOLDERS: TemplatePlaceholder[] =
  TEMPLATE_VARIABLES.flatMap((v) => v.placeholders);

export {
  TEMPLATE_VARIABLES,
  TEMPLATE_PLACEHOLDERS,
  type TemplatePlaceholder,
  type TemplateEvent,
  type TemplateVariableConfig,
};
