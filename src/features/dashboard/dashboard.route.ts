import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { authorize } from "../../middleware/authorize.middleware";
import { validate } from "../../middleware/validate.middleware";
import { dashboardQuerySchema } from "./dashboard.validation";
import * as dashboardController from "./dashboard.controller";

const router = Router();

router.use(authenticate);
router.get(
  "/",
  authorize("dashboard:read"),
  validate(dashboardQuerySchema, "query"),
  dashboardController.getStats
);

export default router;
