import { PaymentMethod } from "@prisma/client";
import type { ParserBuilder, SearchParams } from "nuqs/server";
import { createLoader, createSerializer, parseAsStringEnum } from "nuqs/server";
import z from "zod";
type PaymentMethodSearchParams = {
  method: ParserBuilder<PaymentMethod>;
};

export const paymentMethodSearchParams = {
  method: parseAsStringEnum([
    "CASH",
    "ONLINE",
    "CHEQUE",
    "BANK_TRANSFER",
    "MOBILE_MONEY",
  ] as const)
} satisfies PaymentMethodSearchParams;

const load = createLoader(paymentMethodSearchParams);
export const loadPaymentMethodSearchParams = (searchParams: SearchParams) => {
  const loaded = load(searchParams);

  console.log("Loaded search params:", loaded);

  return z.object({ method: z.enum(PaymentMethod).nullable().catch(null) }).parse(loaded);
};
export const serializePaymentMethodSearchParams =
  createSerializer(paymentMethodSearchParams);
