import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../../config/env";
import { prisma } from "../../config/prisma";
import { requireAdmin } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import { AppError } from "../../utils/app-error";

export const authRouter = Router();

const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1),
    keepSignedIn: z.boolean().optional().default(true),
  }),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough(),
});

authRouter.post("/login", validate(loginSchema), async (req, res, next) => {
  try {
    const email = req.body.email.trim().toLowerCase();
    const { password, keepSignedIn } = req.body;

    const user = await prisma.teamUser.findUnique({ where: { email } });
    if (!user) {
      throw new AppError(
        "Invalid email address or password",
        401,
        "INVALID_CREDENTIALS"
      );
    }

    const passwordValid = await bcrypt.compare(password, user.passwordHash);
    if (!passwordValid) {
      throw new AppError(
        "Invalid email address or password",
        401,
        "INVALID_CREDENTIALS"
      );
    }

    const token = jwt.sign(
      { sub: user.id, email: user.email },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"] }
    );

    res.cookie(env.COOKIE_NAME, token, {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: keepSignedIn ? 7 * 24 * 60 * 60 * 1000 : undefined,
    });

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          name: user.name,
          initials: user.initials,
          email: user.email,
          role: user.role,
        },
        token,
      },
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post("/logout", (_req, res) => {
  res.clearCookie(env.COOKIE_NAME, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: env.NODE_ENV === "production" ? "none" : "lax",
  });
  res.json({ success: true, data: { message: "Signed out" } });
});

authRouter.get("/me", requireAdmin, (req, res) => {
  res.json({ success: true, data: { user: req.admin } });
});
