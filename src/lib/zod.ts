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