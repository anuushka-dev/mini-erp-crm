import { Router } from "express";

import {
  cancelChallan,
  confirmChallan,
  createChallan,
  generateChallanPdfFile,
  getChallanById,
  getChallans,
  updateChallan,
} from "./challan.controller";

import { authMiddleware } from "../../middleware/auth.middleware";
import { requireRoles } from "../../middleware/role.middleware";

const router = Router();

const allRoles = [
  "ADMIN",
  "SALES",
  "WAREHOUSE",
  "ACCOUNTS",
] as const;

const challanManagers = [
  "ADMIN",
  "SALES",
] as const;

router.get(
  "/",
  authMiddleware,
  requireRoles(...allRoles),
  getChallans,
);

router.post(
  "/",
  authMiddleware,
  requireRoles(...challanManagers),
  createChallan,
);

router.get(
  "/:id/pdf",
  authMiddleware,
  requireRoles(...allRoles),
  generateChallanPdfFile,
);

router.get(
  "/:id",
  authMiddleware,
  requireRoles(...allRoles),
  getChallanById,
);

router.put(
  "/:id",
  authMiddleware,
  requireRoles(...challanManagers),
  updateChallan,
);

router.post(
  "/:id/confirm",
  authMiddleware,
  requireRoles(...challanManagers),
  confirmChallan,
);

router.post(
  "/:id/cancel",
  authMiddleware,
  requireRoles(...challanManagers),
  cancelChallan,
);

export default router;