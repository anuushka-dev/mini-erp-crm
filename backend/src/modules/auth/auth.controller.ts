import type { Request, Response, NextFunction } from "express";

import { loginSchema } from "./auth.schema";
import { authService } from "./auth.service";
import type { AuthenticatedRequest } from "../../middleware/auth.middleware";

export async function login(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const input = loginSchema.parse(req.body);

    const result = await authService.login(input);

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export function me(
  req: AuthenticatedRequest,
  res: Response,
) {
  return res.status(200).json({
    success: true,
    data: {
      userId: req.user!.userId,
      role: req.user!.role,
    },
  });
}