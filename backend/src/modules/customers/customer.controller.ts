import type { NextFunction, Request, Response } from "express";

import {
  customerIdSchema,
  createCustomerSchema,
  createFollowUpSchema,
  customerQuerySchema,
  updateCustomerSchema,
} from "./customer.schema";

import { customerService } from "./customer.service";
import type { AuthenticatedRequest } from "../../middleware/auth.middleware";

export async function createCustomer(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const input = createCustomerSchema.parse(req.body);

    const customer = await customerService.createCustomer(input);

    return res.status(201).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    next(error);
  }
}

export async function getCustomers(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const query = customerQuerySchema.parse(req.query);

    const result = await customerService.getCustomers(query);

    return res.status(200).json({
      success: true,
      data: result.customers,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
}

export async function getCustomerById(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { id } = customerIdSchema.parse(req.params);

    const customer = await customerService.getCustomerById(id);

    return res.status(200).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateCustomer(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { id } = customerIdSchema.parse(req.params);
    const input = updateCustomerSchema.parse(req.body);

    const customer = await customerService.updateCustomer(id, input);

    return res.status(200).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    next(error);
  }
}

export async function addFollowUp(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const { id } = customerIdSchema.parse(req.params);
    const input = createFollowUpSchema.parse(req.body);

    if (!req.user) {
      return next(new Error("Authentication required"));
    }

    const followUp = await customerService.addFollowUp(
      id,
      req.user.userId,
      input,
    );

    return res.status(201).json({
      success: true,
      data: followUp,
    });
  } catch (error) {
    next(error);
  }
}

export async function getFollowUps(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { id } = customerIdSchema.parse(req.params);

    const followUps = await customerService.getFollowUps(id);

    return res.status(200).json({
      success: true,
      data: followUps,
    });
  } catch (error) {
    next(error);
  }
}