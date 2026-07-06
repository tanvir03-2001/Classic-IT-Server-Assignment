import { Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { sendResponse } from "../../utils/ApiResponse";
import { AuthRequest } from "../../middleware/auth.middleware";
import * as userService from "./user.service";

export const login = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { email, password } = req.body;
  const { user, token } = await userService.loginUser(email, password);

  sendResponse({
    res,
    message: "Login successful",
    data: { user, token },
  });
});

export const getMe = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await userService.getProfile(req.user!._id.toString());

  sendResponse({
    res,
    message: "Profile fetched successfully",
    data: user,
  });
});

export const register = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await userService.createUser(req.body);

  sendResponse({
    res,
    statusCode: 201,
    message: "User created successfully",
    data: user,
  });
});

export const getUsers = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = await userService.getUsers(req.query as never);

  sendResponse({
    res,
    message: "Users fetched successfully",
    data: result.data,
    meta: result.meta,
  });
});

export const updateUser = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await userService.updateUser(
    req.params.id as string,
    req.body,
    req.user!._id.toString()
  );

  sendResponse({
    res,
    message: "User updated successfully",
    data: user,
  });
});

export const deleteUser = asyncHandler(async (req: AuthRequest, res: Response) => {
  await userService.deleteUser(req.params.id as string, req.user!._id.toString());

  sendResponse({
    res,
    message: "User deleted successfully",
  });
});
