import { z } from "zod";

export const createStockMovementSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
  quantity: z.coerce
    .number()
    .int()
    .positive("Quantity must be greater than zero"),
  movementType: z.enum(["IN", "OUT"]),
  reason: z.string().trim().min(1, "Reason is required"),
});

export const inventoryProductIdSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),
});

export const inventoryQuerySchema = z.object({
  search: z.string().trim().optional(),
  warehouseId: z.string().optional(),
  lowStock: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export type CreateStockMovementInput = z.infer<
  typeof createStockMovementSchema
>;

export type InventoryQueryInput = z.infer<
  typeof inventoryQuerySchema
>;