import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { authorize } from "../../middleware/authorize.middleware";
import { validate } from "../../middleware/validate.middleware";
import { createSaleSchema, saleQuerySchema } from "./sale.validation";
import * as saleController from "./sale.controller";

const router = Router();

router.use(authenticate);

router.get(
  "/",
  authorize("sales:read"),
  validate(saleQuerySchema, "query"),
  saleController.getSales
);

router.get(
  "/:id",
  authorize("sales:read"),
  saleController.getSaleById
);

router.post(
  "/",
  authorize("sales:create"),
  validate(createSaleSchema),
  saleController.createSale
);

export default router;
