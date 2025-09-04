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
  defaultValidationErrorsShape: "formatted",
}).outputSchema(ActionOutputSchema);

// More efficient type definitions
type ActionReturn = ReturnType<typeof actionClient.action>;
type Result = InferSafeActionFnResult<ActionReturn>;

// Constant error responses to avoid repeated object creation
const NO_RESULT_ERROR = {
  success: false as const,
  message: "No result returned",
} as const;

const SERVER_ERROR = {
  success: false as const,
  message: "Server error. Please try again later.",
} as const;

export function getReadableActionResult(result: Result | undefined) {
  console.log("getting action result for:", result);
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
      message: convertFormattedZodErrorToString(result.validationErrors),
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

function convertFormattedZodErrorToString(formatted: {
  formErrors: string[];
  fieldErrors: Record<string, string[]>;
}): string {
  const fieldErrorMessages = Object.entries(formatted.fieldErrors)
    .map(([field, errors]) => `- ${field}: ${errors.join(", ")}`)
    .join("\n");

  return [...fieldErrorMessages, ...formatted.formErrors].join("\n");
}

export default actionClient;
