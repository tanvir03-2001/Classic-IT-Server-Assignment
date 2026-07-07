import { Product } from "../features/product/product.model";

export const generateUniqueSku = async (
  baseSku: string,
  excludeId?: string
): Promise<string> => {
  const normalized = baseSku.trim().toUpperCase().replace(/\s+/g, "-");
  let candidate = normalized;
  let counter = 1;

  while (await skuExists(candidate, excludeId)) {
    counter += 1;
    candidate = `${normalized}-${counter}`;
  }

  return candidate;
};

const skuExists = async (sku: string, excludeId?: string): Promise<boolean> => {
  const query: Record<string, unknown> = { sku };
  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  return Boolean(await Product.findOne(query));
};
