import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware";
import { authorize } from "../../middleware/authorize.middleware";
import { validate } from "../../middleware/validate.middleware";
import { handleUpload } from "../../middleware/upload.middleware";
import {
  createProductSchema,
  updateProductSchema,
  productQuerySchema,
} from "./product.validation";
import * as productController from "./product.controller";

const router = Router();

router.use(authenticate);

router.get(
  "/",
  authorize("products:read"),
  validate(productQuerySchema, "query"),
  productController.getProducts
);

router.get(
  "/:id",
  authorize("products:read"),
  productController.getProductById
);

router.post(
  "/",
  authorize("products:create"),
  handleUpload("image"),
  validate(createProductSchema),
  productController.createProduct
);

router.put(
  "/:id",
  authorize("products:update"),
  handleUpload("image"),
  validate(updateProductSchema),
  productController.updateProduct
);

router.delete(
  "/:id",
  authorize("products:delete"),
  productController.deleteProduct
);

export default router;
