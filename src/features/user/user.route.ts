import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { authorize } from "../../middleware/authorize.middleware";
import { validate } from "../../middleware/validate.middleware";
import {
  loginSchema,
  registerSchema,
  updateUserSchema,
  userQuerySchema,
} from "./user.validation";
import * as userController from "./user.controller";

const router = Router();

router.post("/login", validate(loginSchema), userController.login);
router.get("/me", authenticate, userController.getMe);

router.get(
  "/users",
  authenticate,
  authorize("users:read"),
  validate(userQuerySchema, "query"),
  userController.getUsers
);

router.post(
  "/users",
  authenticate,
  authorize("users:create"),
  validate(registerSchema),
  userController.register
);

router.post(
  "/register",
  authenticate,
  authorize("users:create"),
  validate(registerSchema),
  userController.register
);

router.put(
  "/users/:id",
  authenticate,
  authorize("users:update"),
  validate(updateUserSchema),
  userController.updateUser
);

router.delete(
  "/users/:id",
  authenticate,
  authorize("users:delete"),
  userController.deleteUser
);

export default router;
