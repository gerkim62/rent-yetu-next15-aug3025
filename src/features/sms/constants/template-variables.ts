const GENERAL_EVENT_PLACEHOLDERS = [
  "TenantName",
  "PropertyName",
  "UnitName",
] as const;

const TEMPLATE_VARIABLES = [
  {
    event: "new_tenant",
    placeholders: [...GENERAL_EVENT_PLACEHOLDERS],
  },
  {
    event: "payment_added",
    placeholders: ["PaymentAmount", ...GENERAL_EVENT_PLACEHOLDERS],
  },
  {
    event: "online_payment",
    placeholders: ["PaymentAmount", "TransactionCode", ...GENERAL_EVENT_PLACEHOLDERS],
  },
  {
    event: "move_out",
    placeholders: ["MoveOutDate", ...GENERAL_EVENT_PLACEHOLDERS],
  },
  {
    event: "rent_change",
    placeholders: ["NewRentAmount", "EffectiveDate", ...GENERAL_EVENT_PLACEHOLDERS],
  },
  {
    event: "general",
    placeholders: [...GENERAL_EVENT_PLACEHOLDERS],
  },
] as const;

type TemplateVariableConfig = (typeof TEMPLATE_VARIABLES)[number];
type TemplatePlaceholder = TemplateVariableConfig["placeholders"][number];
type TemplateEvent = TemplateVariableConfig["event"];

const TEMPLATE_PLACEHOLDERS: TemplatePlaceholder[] = Array.from(
  new Set(TEMPLATE_VARIABLES.flatMap((v) => v.placeholders))
);

export {
  TEMPLATE_VARIABLES,
  TEMPLATE_PLACEHOLDERS,
  type TemplatePlaceholder,
  type TemplateEvent,
  type TemplateVariableConfig,
};
