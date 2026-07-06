import { ApiError } from "../../utils/ApiError";
import { QueryBuilder } from "../../utils/queryBuilder";
import { Product, IProduct } from "./product.model";

interface ProductInput {
  name: string;
  sku: string;
  category: string;
  purchasePrice: number;
  sellingPrice: number;
  stockQuantity: number;
  image: string;
}

interface ProductQuery {
  search?: string;
  category?: string;
  page?: number;
  limit?: number;
  sort?: string;
}

export const createProduct = async (data: ProductInput): Promise<IProduct> => {
  const existing = await Product.findOne({ sku: data.sku.toUpperCase() });
  if (existing) {
    throw new ApiError(409, "Product with this SKU already exists");
  }

  return Product.create({ ...data, sku: data.sku.toUpperCase() });
};

export const getProducts = async (query: ProductQuery) => {
  const { search, category, page = 1, limit = 10, sort } = query;

  const builder = new QueryBuilder<IProduct>(Product);
  return builder
    .search(search, ["name", "sku", "category"])
    .filter(category ? { category } : undefined)
    .sort(sort)
    .paginate(page, limit);
};

export const getProductById = async (id: string): Promise<IProduct> => {
  const product = await Product.findById(id);
  if (!product) {
    throw new ApiError(404, "Product not found");
  }
  return product;
};

export const updateProduct = async (
  id: string,
  data: Partial<ProductInput>
): Promise<IProduct> => {
  if (data.sku) {
    const existing = await Product.findOne({
      sku: data.sku.toUpperCase(),
      _id: { $ne: id },
    });
    if (existing) {
      throw new ApiError(409, "Product with this SKU already exists");
    }
    data.sku = data.sku.toUpperCase();
  }

  const product = await Product.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });

  if (!product) {
    throw new ApiError(404, "Product not found");
  }

  return product;
};

export const deleteProduct = async (id: string): Promise<void> => {
  const product = await Product.findByIdAndDelete(id);
  if (!product) {
    throw new ApiError(404, "Product not found");
  }
};

export const getLowStockProducts = async (
  threshold = 5,
  page = 1,
  limit = 10
) => {
  const query = { stockQuantity: { $lt: threshold } };
  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    Product.find(query).sort({ stockQuantity: 1 }).skip(skip).limit(limit),
    Product.countDocuments(query),
  ]);

  return {
    data,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

export const reduceStock = async (
  productId: string,
  quantity: number
): Promise<IProduct> => {
  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, `Product not found: ${productId}`);
  }

  if (product.stockQuantity < quantity) {
    throw new ApiError(
      400,
      `Insufficient stock for "${product.name}". Available: ${product.stockQuantity}, Requested: ${quantity}`
    );
  }

  product.stockQuantity -= quantity;
  await product.save();
  return product;
};
