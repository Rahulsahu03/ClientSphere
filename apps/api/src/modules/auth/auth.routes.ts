import { Router } from "express";
import { z } from "zod";
import {
  loginUser,
  refreshAccessToken,
  registerUser,
  revokeRefreshToken,
} from "./auth.service";
import { requireAuth } from "../../middleware/auth";
import { prisma } from "../../lib/prisma";

export const authRouter = Router();

const registerSchema = z.object({
  organizationName: z.string().min(2).max(120),
  email: z.string().email(),
  password: z.string().min(8).max(100),
  firstName: z.string().min(1).max(60),
  lastName: z.string().min(1).max(60),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

authRouter.post("/register", async (req, res, next) => {
  try {
    const input = registerSchema.parse(req.body);
    const data = await registerUser(input);
    res.status(201).json({ data });
  } catch (err) {
    next(err);
  }
});

authRouter.post("/login", async (req, res, next) => {
  try {
    const input = loginSchema.parse(req.body);
    const data = await loginUser(input);
    res.json({ data });
  } catch (err) {
    next(err);
  }
});

authRouter.post("/refresh", async (req, res, next) => {
  try {
    const { refreshToken } = refreshSchema.parse(req.body);
    const data = await refreshAccessToken(refreshToken);
    res.json({ data });
  } catch (err) {
    next(err);
  }
});

authRouter.post("/logout", async (req, res, next) => {
  try {
    const { refreshToken } = refreshSchema.parse(req.body);
    await revokeRefreshToken(refreshToken);
    res.json({ data: { revoked: true } });
  } catch (err) {
    next(err);
  }
});

authRouter.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.auth!.userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        organizationId: true,
        isActive: true,
        createdAt: true,
      },
    });
    res.json({ data: user });
  } catch (err) {
    next(err);
  }
});
