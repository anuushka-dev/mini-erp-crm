import { z } from "zod";

export const createCustomerSchema = z.object({
  customerName: z.string().trim().min(1, "Customer name is required"),
  mobile: z.string().trim().min(10, "Valid mobile number is required"),
  email: z.string().trim().email("Invalid email address"),
  businessName: z.string().trim().min(1, "Business name is required"),
  gstNumber: z.string().trim().optional(),
  customerType: z.enum(["RETAIL", "WHOLESALE", "DISTRIBUTOR"]),
  address: z.string().trim().min(1, "Address is required"),
  status: z.enum(["LEAD", "ACTIVE", "INACTIVE"]).default("LEAD"),
  followUpDate: z.coerce.date().optional(),
  notes: z.string().trim().optional(),
});

export const updateCustomerSchema = createCustomerSchema.partial();

export const customerIdSchema = z.object({
  id: z.string().min(1, "Customer ID is required"),
});

export const customerQuerySchema = z.object({
  search: z.string().trim().optional(),
  status: z.enum(["LEAD", "ACTIVE", "INACTIVE"]).optional(),
  customerType: z
    .enum(["RETAIL", "WHOLESALE", "DISTRIBUTOR"])
    .optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export const createFollowUpSchema = z.object({
  followUpDate: z.coerce.date(),
  note: z.string().trim().min(1, "Follow-up note is required"),
});

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
export type CustomerQueryInput = z.infer<typeof customerQuerySchema>;
export type CreateFollowUpInput = z.infer<typeof createFollowUpSchema>;