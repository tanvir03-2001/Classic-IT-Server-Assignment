import { Response, NextFunction } from "express";
import { ApiError } from "../utils/ApiError";
import { AuthRequest } from "./auth.middleware";

export type Role = "admin" | "manager" | "employee";

const rolePermissions: Record<Role, string[]> = {
  admin: ["*"],
  manager: [
    "products:read",
    "products:create",
    "products:update",
    "products:delete",
    "sales:read",
    "sales:create",
    "dashboard:read",
  ],
  employee: [
    "products:read",
    "sales:read",
    "sales:create",
    "dashboard:read",
  ],
};

export const authorize = (...permissions: string[]) => {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new ApiError(401, "Authentication required"));
    }

    const userRole = req.user.role as Role;
    const userPermissions = rolePermissions[userRole] || [];

    if (userPermissions.includes("*")) {
      return next();
    }

    const hasPermission = permissions.some((p) => userPermissions.includes(p));

    if (!hasPermission) {
      return next(new ApiError(403, "You do not have permission to perform this action"));
    }

    next();
  };
};
