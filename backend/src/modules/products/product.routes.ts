import { Router } from "express";

import {
  createProduct,
  getProductById,
  getProducts,
  updateProduct,
} from "./product.controller";

import { authMiddleware } from "../../middleware/auth.middleware";
import { requireRoles } from "../../middleware/role.middleware";

const router = Router();

const allRoles = [
  "ADMIN",
  "SALES",
  "WAREHOUSE",
  "ACCOUNTS",
] as const;

const productManagers = [
  "ADMIN",
  "WAREHOUSE",
] as const;

router.get(
  "/",
  authMiddleware,
  requireRoles(...allRoles),
  getProducts,
);

router.post(
  "/",
  authMiddleware,
  requireRoles(...productManagers),
  createProduct,
);

router.get(
  "/:id",
  authMiddleware,
  requireRoles(...allRoles),
  getProductById,
);

router.put(
  "/:id",
  authMiddleware,
  requireRoles(...productManagers),
  updateProduct,
);

export default router;