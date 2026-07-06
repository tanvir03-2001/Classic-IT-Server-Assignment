import { ApiError } from "../../utils/ApiError";
import { QueryBuilder } from "../../utils/queryBuilder";
import { Product } from "../product/product.model";
import { Sale, ISale } from "./sale.model";

interface SaleItemInput {
  product: string;
  quantity: number;
}

interface SaleQuery {
  page?: number;
  limit?: number;
  sort?: string;
}

export const createSale = async (
  items: SaleItemInput[],
  userId: string
): Promise<ISale> => {
  const saleItems = [];
  let grandTotal = 0;

  for (const item of items) {
    const product = await Product.findById(item.product);
    if (!product) {
      throw new ApiError(404, `Product not found: ${item.product}`);
    }

    if (product.stockQuantity < item.quantity) {
      throw new ApiError(
        400,
        `Insufficient stock for "${product.name}". Available: ${product.stockQuantity}`
      );
    }

    const subtotal = product.sellingPrice * item.quantity;
    saleItems.push({
      product: product._id,
      productName: product.name,
      quantity: item.quantity,
      unitPrice: product.sellingPrice,
      subtotal,
    });

    grandTotal += subtotal;
  }

  for (const item of items) {
    const updated = await Product.findOneAndUpdate(
      { _id: item.product, stockQuantity: { $gte: item.quantity } },
      { $inc: { stockQuantity: -item.quantity } },
      { new: true }
    );

    if (!updated) {
      throw new ApiError(400, "Insufficient stock. Please try again.");
    }
  }

  return Sale.create({ items: saleItems, grandTotal, createdBy: userId });
};

export const getSales = async (query: SaleQuery) => {
  const { page = 1, limit = 10, sort } = query;

  const builder = new QueryBuilder<ISale>(Sale);
  const result = await builder.sort(sort).paginate(page, limit);

  await Sale.populate(result.data, { path: "createdBy", select: "name email role" });

  return result;
};

export const getSaleById = async (id: string): Promise<ISale> => {
  const sale = await Sale.findById(id).populate("createdBy", "name email role");
  if (!sale) {
    throw new ApiError(404, "Sale not found");
  }
  return sale;
};

export const getTotalSalesCount = async (): Promise<number> => {
  return Sale.countDocuments();
};

export const getTotalSalesAmount = async (): Promise<number> => {
  const result = await Sale.aggregate([
    { $group: { _id: null, total: { $sum: "$grandTotal" } } },
  ]);
  return result[0]?.total || 0;
};
