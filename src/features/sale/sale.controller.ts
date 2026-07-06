import { Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { sendResponse } from "../../utils/ApiResponse";
import { AuthRequest } from "../../middleware/auth.middleware";
import * as saleService from "./sale.service";

export const createSale = asyncHandler(async (req: AuthRequest, res: Response) => {
  const sale = await saleService.createSale(req.body.items, req.user!._id.toString());

  sendResponse({
    res,
    statusCode: 201,
    message: "Sale created successfully",
    data: sale,
  });
});

export const getSales = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await saleService.getSales(req.query as never);

  sendResponse({
    res,
    message: "Sales fetched successfully",
    data: result.data,
    meta: result.meta,
  });
});

export const getSaleById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const sale = await saleService.getSaleById(req.params.id as string);

  sendResponse({
    res,
    message: "Sale fetched successfully",
    data: sale,
  });
});
