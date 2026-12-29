import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { prisma } from "../config/prisma";
import { AppError } from "../utils/app-error";

export interface AuthenticatedAdmin {
  id: string;
  email: string;
  name: string;
  initials: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      admin?: AuthenticatedAdmin;
    }
  }
}

interface JwtPayload {
  sub: string;
  email: string;
}

export async function requireAdmin(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const cookieToken = req.cookies?.[env.COOKIE_NAME] as string | undefined;
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7)
      : undefined;

    const token = cookieToken || bearerToken;
    if (!token) {
      throw new AppError("Authentication required", 401, "UNAUTHORIZED");
    }

    const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    const user = await prisma.teamUser.findUnique({
      where: { id: decoded.sub },
      select: {
        id: true,
        email: true,
        name: true,
        initials: true,
        role: true,
      },
    });

    if (!user) {
      throw new AppError("Invalid or expired session", 401, "UNAUTHORIZED");
    }

    req.admin = user;
    next();
  } catch (err) {
    if (err instanceof AppError) {
      next(err);
      return;
    }
    next(new AppError("Invalid or expired session", 401, "UNAUTHORIZED"));
  }
}
