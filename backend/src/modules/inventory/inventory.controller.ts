import type { NextFunction, Response } from "express";

import {
  createStockMovementSchema,
  inventoryProductIdSchema,
  inventoryQuerySchema,
} from "./inventory.schema";

import { inventoryService } from "./inventory.service";
import type { AuthenticatedRequest } from "../../middleware/auth.middleware";

export async function createStockMovement(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const input = createStockMovementSchema.parse(req.body);

    if (!req.user) {
      return next(new Error("Authentication required"));
    }

    const result = await inventoryService.createStockMovement(
      input,
      req.user.userId,
    );

    return res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getInventory(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const query = inventoryQuerySchema.parse(req.query);

    const result = await inventoryService.getInventory(query);

    return res.status(200).json({
      success: true,
      data: result.products,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
}

export async function getProductMovements(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const { productId } = inventoryProductIdSchema.parse(req.params);

    const movements =
      await inventoryService.getProductMovements(productId);

    return res.status(200).json({
      success: true,
      data: movements,
    });
  } catch (error) {
    next(error);
  }
}