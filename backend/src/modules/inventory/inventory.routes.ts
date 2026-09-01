import { Router } from "express";

import {
  createStockMovement,
  getInventory,
  getProductMovements,
} from "./inventory.controller";

import { authMiddleware } from "../../middleware/auth.middleware";
import { requireRoles } from "../../middleware/role.middleware";

const router = Router();

const allRoles = [
  "ADMIN",
  "SALES",
  "WAREHOUSE",
  "ACCOUNTS",
] as const;

const inventoryManagers = [
  "ADMIN",
  "WAREHOUSE",
] as const;

router.get(
  "/",
  authMiddleware,
  requireRoles(...allRoles),
  getInventory,
);

router.get(
  "/:productId/movements",
  authMiddleware,
  requireRoles(...allRoles),
  getProductMovements,
);

router.post(
  "/movements",
  authMiddleware,
  requireRoles(...inventoryManagers),
  createStockMovement,
);

export default router;