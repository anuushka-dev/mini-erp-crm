import { Router } from "express";

import {
  addFollowUp,
  createCustomer,
  getCustomerById,
  getCustomers,
  getFollowUps,
  updateCustomer,
} from "./customer.controller";

import { authMiddleware } from "../../middleware/auth.middleware";
import { requireRoles } from "../../middleware/role.middleware";

const router = Router();

const allRoles = [
  "ADMIN",
  "SALES",
  "WAREHOUSE",
  "ACCOUNTS",
] as const;

const customerManagers = [
  "ADMIN",
  "SALES",
] as const;

router.get(
  "/",
  authMiddleware,
  requireRoles(...allRoles),
  getCustomers,
);

router.post(
  "/",
  authMiddleware,
  requireRoles(...customerManagers),
  createCustomer,
);

router.get(
  "/:id",
  authMiddleware,
  requireRoles(...allRoles),
  getCustomerById,
);

router.put(
  "/:id",
  authMiddleware,
  requireRoles(...customerManagers),
  updateCustomer,
);

router.post(
  "/:id/follow-ups",
  authMiddleware,
  requireRoles(...customerManagers),
  addFollowUp,
);

router.get(
  "/:id/follow-ups",
  authMiddleware,
  requireRoles(...allRoles),
  getFollowUps,
);

export default router;