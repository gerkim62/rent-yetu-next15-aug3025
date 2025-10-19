import { z } from "zod";

/**
 * Individual SMS item in success response
 */
export const umsSmsDataItemSchema = z.object({
  phone: z.string(),
  status: z.enum(["success", "failed"]),
  message_id: z.string(),
  sms_cost: z.number(),
});

/**
 * UMS SMS success response schema
 */
export const umsSmsSuccessResponseSchema = z.object({
  status: z.literal("complete"),
  message: z.string(),
  data: z.array(umsSmsDataItemSchema),
});

/**
 * UMS SMS error response schema
 */
export const umsSmsErrorResponseSchema = z.object({
  status: z.literal("error"),
  error_code: z.number(),
  message: z.string(),
});

/**
 * Combined schema for all UMS responses
 */
export const umsSmsResponseSchema = z.union([
  umsSmsSuccessResponseSchema,
  umsSmsErrorResponseSchema,
]);

/**
 * Type inference
 */
export type UmsSmsResponse = z.infer<typeof umsSmsResponseSchema>;
export type UmsSmsSuccessResponse = z.infer<typeof umsSmsSuccessResponseSchema>;
export type UmsSmsErrorResponse = z.infer<typeof umsSmsErrorResponseSchema>;
