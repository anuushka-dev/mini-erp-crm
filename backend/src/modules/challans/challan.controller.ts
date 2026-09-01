import type { NextFunction, Response } from "express";

import {
  challanIdSchema,
  challanQuerySchema,
  createChallanSchema,
  updateChallanSchema,
} from "./challan.schema";

import { challanService } from "./challan.service";
import type { AuthenticatedRequest } from "../../middleware/auth.middleware";
import { generateChallanPdf } from "../../services/pdf/challanPdf.service";

export async function generateChallanPdfFile(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const { id } = challanIdSchema.parse(req.params);

    const challan = await challanService.getChallanById(id);

    const pdf = generateChallanPdf({
      challanNumber: challan.challanNumber,
      status: challan.status,
      createdAt: challan.createdAt,
      totalQuantity: challan.totalQuantity,
      customer: {
        customerName: challan.customer.customerName,
        businessName: challan.customer.businessName,
        mobile: challan.customer.mobile,
        email: challan.customer.email,
        gstNumber: challan.customer.gstNumber,
        address: challan.customer.address,
      },
      items: challan.items.map((item) => ({
        productNameSnapshot: item.productNameSnapshot,
        skuSnapshot: item.skuSnapshot,
        unitPriceSnapshot: item.unitPriceSnapshot.toString(),
        quantity: item.quantity,
      })),
    });

    res.setHeader("Content-Type", "application/pdf");

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${challan.challanNumber}.pdf"`,
    );

    pdf.pipe(res);
  } catch (error) {
    next(error);
  }
}

export async function createChallan(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const input = createChallanSchema.parse(req.body);

    if (!req.user) {
      return next(new Error("Authentication required"));
    }

    const challan = await challanService.createChallan(
      input,
      req.user.userId,
    );

    return res.status(201).json({
      success: true,
      data: challan,
    });
  } catch (error) {
    next(error);
  }
}

export async function getChallans(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const query = challanQuerySchema.parse(req.query);

    const result = await challanService.getChallans(query);

    return res.status(200).json({
      success: true,
      data: result.challans,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
}

export async function getChallanById(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const { id } = challanIdSchema.parse(req.params);

    const challan = await challanService.getChallanById(id);

    return res.status(200).json({
      success: true,
      data: challan,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateChallan(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const { id } = challanIdSchema.parse(req.params);
    const input = updateChallanSchema.parse(req.body);

    const challan = await challanService.updateChallan(
      id,
      input,
    );

    return res.status(200).json({
      success: true,
      data: challan,
    });
  } catch (error) {
    next(error);
  }
}

export async function confirmChallan(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const { id } = challanIdSchema.parse(req.params);

    const challan = await challanService.confirmChallan(id);

    return res.status(200).json({
      success: true,
      data: challan,
    });
  } catch (error) {
    next(error);
  }
}

export async function cancelChallan(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const { id } = challanIdSchema.parse(req.params);

    const challan = await challanService.cancelChallan(id);

    return res.status(200).json({
      success: true,
      data: challan,
    });
  } catch (error) {
    next(error);
  }
}