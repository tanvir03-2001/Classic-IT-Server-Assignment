import { z } from "zod";

export const createSaleSchema = z.object({
  items: z
    .array(
      z.object({
        product: z.string().min(1, "Product ID is required"),
        quantity: z.coerce.number().int().min(1, "Quantity must be at least 1"),
      })
    )
    .min(1, "At least one product is required"),
});

export const saleQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  sort: z.string().optional(),
});
