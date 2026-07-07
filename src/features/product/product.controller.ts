import { Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { sendResponse } from "../../utils/ApiResponse";
import { ApiError } from "../../utils/ApiError";
import {
  deleteProductImage,
  uploadProductImage,
} from "../../utils/cloudinaryStorage";
import { AuthRequest } from "../../middleware/auth.middleware";
import * as productService from "./product.service";

export const createProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.file) {
    throw new ApiError(400, "Product image is required");
  }

  const uploadedImage = await uploadProductImage(req.file);

  try {
    const product = await productService.createProduct({
      ...req.body,
      image: uploadedImage.secureUrl,
      imagePublicId: uploadedImage.publicId,
    });

    sendResponse({
      res,
      statusCode: 201,
      message: "Product created successfully",
      data: product,
    });
  } catch (error) {
    await deleteProductImage(uploadedImage.publicId);
    throw error;
  }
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
  let uploadedImage: Awaited<ReturnType<typeof uploadProductImage>> | undefined;

  if (req.file) {
    uploadedImage = await uploadProductImage(req.file);
    updateData.image = uploadedImage.secureUrl;
    updateData.imagePublicId = uploadedImage.publicId;
  }

  try {
    const product = await productService.updateProduct(req.params.id as string, updateData);

    sendResponse({
      res,
      message: "Product updated successfully",
      data: product,
    });
  } catch (error) {
    if (uploadedImage) {
      await deleteProductImage(uploadedImage.publicId);
    }
    throw error;
  }
});

export const deleteProduct = asyncHandler(async (req: AuthRequest, res: Response) => {
  await productService.deleteProduct(req.params.id as string);

  sendResponse({
    res,
    message: "Product deleted successfully",
  });
});
