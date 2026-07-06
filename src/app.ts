import express from "express";
import cors from "cors";
import { env } from "./config/env";
import { getUploadsPath } from "./utils/uploadsPath";
import { errorHandler, notFound } from "./middleware/error.middleware";
import userRoutes from "./features/user/user.route";
import productRoutes from "./features/product/product.route";
import saleRoutes from "./features/sale/sale.route";
import dashboardRoutes from "./features/dashboard/dashboard.route";

const app = express();

app.use(
  cors({
    origin: env.clientUrls,
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(getUploadsPath()));

app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "Mini ERP API is running",
    data: {
      name: "Mini ERP - Inventory & Sales Management System",
      version: "1.0.0",
      health: "/api/health",
      documentation: "See API_DOCUMENTATION.md in the server repository",
      endpoints: {
        auth: "/api/auth",
        products: "/api/products",
        sales: "/api/sales",
        dashboard: "/api/dashboard",
      },
    },
  });
});

app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "API is running" });
});

app.use("/api/auth", userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/sales", saleRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
