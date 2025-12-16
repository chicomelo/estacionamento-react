import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { AppError } from "../errors/AppError";

export function ensureAuthenticated(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    throw new AppError("Token não informado", 401);
  }

  const [, token] = authHeader.split(" ");

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new AppError("JWT_SECRET não configurado", 500);
    }

    const decoded = jwt.verify(token, secret) as { sub: number };
    req.userId = decoded.sub;
    return next();
  } catch {
    throw new AppError("Token inválido ou expirado", 401);
  }
}
