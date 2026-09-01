import { z } from "zod";

const challanItemSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
  quantity: z.coerce
    .number()
    .int()
    .positive("Quantity must be greater than zero"),
});

export const createChallanSchema = z.object({
  customerId: z.string().min(1, "Customer ID is required"),
  items: z
    .array(challanItemSchema)
    .min(1, "At least one product is required"),
});

export const updateChallanSchema = z.object({
  customerId: z.string().min(1, "Customer ID is required").optional(),
  items: z
    .array(challanItemSchema)
    .min(1, "At least one product is required")
    .optional(),
});

export const challanIdSchema = z.object({
  id: z.string().min(1, "Challan ID is required"),
});

export const challanQuerySchema = z.object({
  status: z
    .enum(["DRAFT", "CONFIRMED", "CANCELLED"])
    .optional(),

  customerId: z.string().optional(),

  page: z.coerce.number().int().positive().default(1),

  limit: z.coerce.number().int().positive().max(100).default(20),
});

export type CreateChallanInput = z.infer<typeof createChallanSchema>;
export type UpdateChallanInput = z.infer<typeof updateChallanSchema>;
export type ChallanQueryInput = z.infer<typeof challanQuerySchema>;