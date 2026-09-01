import { z } from "zod";

export const createProductSchema = z.object({
  name: z.string().trim().min(1, "Product name is required"),
  sku: z.string().trim().min(1, "SKU is required"),
  category: z.string().trim().min(1, "Category is required"),
  unitPrice: z.coerce
    .number()
    .nonnegative("Unit price cannot be negative"),
  currentStock: z.coerce
    .number()
    .int()
    .nonnegative("Current stock cannot be negative")
    .default(0),
  minimumStock: z.coerce
    .number()
    .int()
    .nonnegative("Minimum stock cannot be negative")
    .default(0),
  warehouseId: z.string().min(1, "Warehouse is required"),
});

export const updateProductSchema = createProductSchema
  .omit({ currentStock: true })
  .partial();

export const productIdSchema = z.object({
  id: z.string().min(1, "Product ID is required"),
});

export const productQuerySchema = z.object({
  search: z.string().trim().optional(),
  category: z.string().trim().optional(),
  warehouseId: z.string().optional(),
  lowStock: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ProductQueryInput = z.infer<typeof productQuerySchema>;