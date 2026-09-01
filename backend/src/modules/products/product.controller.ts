import type { NextFunction, Request, Response } from "express";

import {
  createProductSchema,
  productIdSchema,
  productQuerySchema,
  updateProductSchema,
} from "./product.schema";

import { productService } from "./product.service";

export async function createProduct(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const input = createProductSchema.parse(req.body);

    const product = await productService.createProduct(input);

    return res.status(201).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
}

export async function getProducts(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const query = productQuerySchema.parse(req.query);

    const result = await productService.getProducts(query);

    return res.status(200).json({
      success: true,
      data: result.products,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
}

export async function getProductById(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { id } = productIdSchema.parse(req.params);

    const product = await productService.getProductById(id);

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateProduct(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { id } = productIdSchema.parse(req.params);
    const input = updateProductSchema.parse(req.body);

    const product = await productService.updateProduct(id, input);

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
}