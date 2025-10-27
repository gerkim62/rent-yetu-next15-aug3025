import { z } from "zod";

const intId = z.string().regex(/^\d+$/); // no built-in int parser on strings
const uuidId = z.uuid();
const cuidId = z.cuid();
const ulidId = z.ulid();

export const isValidPrismaId = (value: string): boolean => {
  console.log("Validating Prisma ID:", value);
  const valid =
    intId.safeParse(value).success ||
    uuidId.safeParse(value).success ||
    cuidId.safeParse(value).success ||
    ulidId.safeParse(value).success;

  console.log("Is valid Prisma ID:", valid);

  return valid;
};

export const PhoneNumberSchema = z
  .string({
    error: "Phone number is required",
  })
  .transform((val) => val.replace(/[+\-().\s]/g, "")) // remove +, spaces, dashes, dots, parentheses
  .transform((val) => {
    // Normalize leading 07 or 01 → 2547 / 2541
    if (/^0?[71]/.test(val)) {
      return "254" + val.slice(
        val.startsWith("0") ? 1 : 0
      ); // remove only leading 0 if present
    }
    
    // Already starts with 254 → keep it
    return val;
  })
  .refine((val) => /^254(7|1)\d{8}$/.test(val), "Invalid phone number");
