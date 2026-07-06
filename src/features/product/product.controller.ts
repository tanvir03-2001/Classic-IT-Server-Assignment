import { Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { sendResponse } from "../../utils/ApiResponse";
import { ApiError } from "../../utils/ApiError";
import { AuthRequest } from "../../middleware/auth.middleware";
import * as productService from "./product.service";

export const createProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.file) {
    throw new ApiError(400, "Product image is required");
  }

  const product = await productService.createProduct({
    ...req.body,
    image: `/uploads/${req.file.filename}`,
  });

  sendResponse({
    res,
    statusCode: 201,
    message: "Product created successfully",
    data: product,
  });
});

export const getProducts = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await productService.getProducts(req.query as never);

  sendResponse({
    res,
    message: "Products fetched successfully",
    data: result.data,
    meta: result.meta,
  });
});

export const getProductById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const product = await productService.getProductById(req.params.id as string);

  sendResponse({
    res,
    message: "Product fetched successfully",
    data: product,
  });
});

export const updateProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  const updateData: Record<string, unknown> = { ...req.body };

  if (req.file) {
    updateData.image = `/uploads/${req.file.filename}`;
  }

  const product = await productService.updateProduct(req.params.id as string, updateData);

  sendResponse({
    res,
    message: "Product updated successfully",
    data: product,
  });
});

export const deleteProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  await productService.deleteProduct(req.params.id as string);

  sendResponse({
    res,
    message: "Product deleted successfully",
  });
});
