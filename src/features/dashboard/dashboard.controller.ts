import { Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { sendResponse } from "../../utils/ApiResponse";
import { AuthRequest } from "../../middleware/auth.middleware";
import * as dashboardService from "./dashboard.service";

export const getStats = asyncHandler(async (req: AuthRequest, res: Response) => {
  const stats = await dashboardService.getDashboardStats(
    req.query as { page?: number; limit?: number }
  );

  sendResponse({
    res,
    message: "Dashboard stats fetched successfully",
    data: stats,
  });
});
