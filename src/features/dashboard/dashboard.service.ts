import { Product } from "../product/product.model";
import * as productService from "../product/product.service";
import * as saleService from "../sale/sale.service";

interface DashboardQuery {
  page?: number;
  limit?: number;
}

export const getDashboardStats = async (query: DashboardQuery = {}) => {
  const { page = 1, limit = 10 } = query;

  const [totalProducts, totalSales, totalRevenue, lowStockResult] =
    await Promise.all([
      Product.countDocuments(),
      saleService.getTotalSalesCount(),
      saleService.getTotalSalesAmount(),
      productService.getLowStockProducts(5, page, limit),
    ]);

  return {
    totalProducts,
    totalSales,
    totalRevenue,
    lowStockProducts: lowStockResult.data,
    lowStockCount: lowStockResult.meta.total,
    lowStockMeta: lowStockResult.meta,
  };
};
