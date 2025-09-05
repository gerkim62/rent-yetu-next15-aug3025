import { PaginationMetaSchema } from "@/features/shared/schemas/pagination";
import {
  createSafeActionClient,
  InferSafeActionFnResult,
} from "next-safe-action";
import z from "zod";
export const ActionOutputSchema = z.union([
  z.object({
    success: z.literal(true),
    message: z.string(),
    payload: z.unknown(),
    pagination: z.union([PaginationMetaSchema, z.literal(false)]),
    logged: z.boolean(),
  }),
  z.object({
    success: z.literal(false),
    message: z.string(),
    logged: z.boolean(),
  }),
]);

export const actionClient = createSafeActionClient({
  defaultValidationErrorsShape: "flattened",
}).outputSchema(ActionOutputSchema);

// More efficient type definitions
type ActionReturn = ReturnType<typeof actionClient.action>;
export type ActionResult = InferSafeActionFnResult<ActionReturn>;

// Constant error responses to avoid repeated object creation
const NO_RESULT_ERROR = {
  success: false as const,
  message: "No result returned",
} as const;

const SERVER_ERROR = {
  success: false as const,
  message: "Server error. Please try again later.",
} as const;

export function getReadableActionResult(result: ActionResult | undefined) {
  console.log("getting action result for:", JSON.stringify(result));
  // Handle missing result
  if (!result) {
    return NO_RESULT_ERROR;
  }

  // Handle server errors
  if (result.serverError) {
    return {
      success: false as const,
      message: SERVER_ERROR.message,
    };
  }

  // Handle validation errors
  if (result.validationErrors) {
    return {
      success: false as const,
      message: convertFlattenedZodErrorToString(result.validationErrors),
    };
  }

  // Handle action-level success/failure
  if (result.data?.success) {
    return {
      success: true as const,
      message: result.data.message,
      data: result.data.payload,
    };
  }

  // Handle action-level failure
  return {
    success: false as const,
    message: result.data?.message || "Unknown error",
  };
}

// example input:  {"validationErrors":{"formErrors":[],"fieldErrors":{"page":["Page must be at least 1"]}}}
function convertFlattenedZodErrorToString(formatted: {
  formErrors: string[];
  fieldErrors: Record<string, string[]>;
}): string {
  const fieldErrorMessages = Object.entries(formatted.fieldErrors)
    .map(([field, errors]) => `- ${field}: ${errors.join(", ")}`)
    .join("\n");

  const allErrors = [];
  if (fieldErrorMessages) allErrors.push(fieldErrorMessages);
  if (formatted.formErrors.length > 0) allErrors.push(...formatted.formErrors);

  return allErrors.join("\n");
}

export default actionClient;
