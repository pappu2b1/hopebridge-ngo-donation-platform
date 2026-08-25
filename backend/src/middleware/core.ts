import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { z, ZodError } from "zod";
import { env } from "../config/env.js";
import { Admin } from "../models/index.js";
export interface AuthRequest extends Request {
  adminId?: string;
}
export const validate =
  (schema: z.ZodTypeAny) =>
  (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (e) {
      next(e);
    }
  };
export const auth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.replace(/^Bearer /, "");
  if (!token)
    return res.status(401).json({ message: "Authentication required" });
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as { sub: string };
    if (!(await Admin.exists({ _id: decoded.sub })))
      return res.status(401).json({ message: "Administrator session is no longer active" });
    req.adminId = decoded.sub;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired session" });
  }
};
export const notFound = (_req: Request, res: Response) =>
  res.status(404).json({ message: "Resource not found" });
export const errors = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  if (err instanceof ZodError)
    return res
      .status(400)
      .json({
        message: "Please correct the highlighted fields",
        errors: err.flatten().fieldErrors,
      });
  if ((err as any).code === 11000)
    return res.status(409).json({ message: "This record already exists" });
  console.error(err);
  return res
    .status(500)
    .json({ message: "Something went wrong. Please try again." });
};
