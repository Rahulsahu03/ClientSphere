import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { UserRole } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { env } from "../../config/env";
import { AppError } from "../../middleware/error-handler";
import { AuthPayload } from "../../middleware/auth";

function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function signAccessToken(payload: AuthPayload): string {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  });
}

function signRefreshToken(payload: AuthPayload): string {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  });
}

export async function registerUser(input: {
  organizationName: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new AppError(409, "EMAIL_EXISTS", "An account with this email already exists");
  }

  const passwordHash = await bcrypt.hash(input.password, 10);
  const slug = `${input.organizationName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")}-${crypto.randomBytes(3).toString("hex")}`;

  const result = await prisma.$transaction(async (tx) => {
    const org = await tx.organization.create({
      data: { name: input.organizationName, slug },
    });

    const user = await tx.user.create({
      data: {
        organizationId: org.id,
        email: input.email,
        passwordHash,
        firstName: input.firstName,
        lastName: input.lastName,
        role: UserRole.CRM_ADMIN,
      },
    });

    // Create default pipeline for the organization
    await tx.pipeline.create({
      data: {
        organizationId: org.id,
        name: "Enterprise Sales",
        isDefault: true,
        stages: {
          create: [
            { name: "New", order: 1, probability: 10 },
            { name: "Qualification", order: 2, probability: 25 },
            { name: "Proposal", order: 3, probability: 50 },
            { name: "Negotiation", order: 4, probability: 75 },
            { name: "Won", order: 5, probability: 100, isWon: true },
            { name: "Lost", order: 6, probability: 0, isLost: true },
          ],
        },
      },
    });

    return { org, user };
  });

  const payload: AuthPayload = {
    userId: result.user.id,
    organizationId: result.org.id,
    role: result.user.role,
    email: result.user.email,
  };

  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  await prisma.refreshToken.create({
    data: {
      userId: result.user.id,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  return {
    accessToken,
    refreshToken,
    user: {
      id: result.user.id,
      email: result.user.email,
      firstName: result.user.firstName,
      lastName: result.user.lastName,
      role: result.user.role,
      organizationId: result.org.id,
    },
  };
}

export async function loginUser(input: { email: string; password: string }) {
  let user = await prisma.user.findUnique({ where: { email: input.email } });

  // Auto-seed demo accounts if they don't exist yet
  if (
    !user &&
    input.email.endsWith("@clientsphere.demo") &&
    input.password === "ClientSphere123!"
  ) {
    const demoPasswordHash = await bcrypt.hash("ClientSphere123!", 10);
    const org =
      (await prisma.organization.findUnique({
        where: { slug: "acme-enterprise" },
      })) ??
      (await prisma.organization.create({
        data: { name: "Acme Enterprise", slug: "acme-enterprise" },
      }));

    const demoUsers = [
      { email: "admin@clientsphere.demo", firstName: "Rahul", lastName: "Mehta", role: UserRole.CRM_ADMIN },
      { email: "manager@clientsphere.demo", firstName: "Sarah", lastName: "Jenkins", role: UserRole.SALES_MANAGER },
      { email: "rep@clientsphere.demo", firstName: "David", lastName: "Chen", role: UserRole.SALES_REP },
      { email: "marketing@clientsphere.demo", firstName: "Elena", lastName: "Rostova", role: UserRole.MARKETING_USER },
      { email: "support@clientsphere.demo", firstName: "Marcus", lastName: "Vance", role: UserRole.SUPPORT_USER },
    ];

    for (const du of demoUsers) {
      await prisma.user.upsert({
        where: { email: du.email },
        update: {},
        create: {
          organizationId: org.id,
          email: du.email,
          passwordHash: demoPasswordHash,
          firstName: du.firstName,
          lastName: du.lastName,
          role: du.role,
        },
      });
    }

    user = await prisma.user.findUnique({ where: { email: input.email } });
  }

  if (!user || !user.isActive) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
  }

  const valid = await bcrypt.compare(input.password, user.passwordHash);
  if (!valid) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
  }

  const payload: AuthPayload = {
    userId: user.id,
    organizationId: user.organizationId,
    role: user.role,
    email: user.email,
  };

  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      organizationId: user.organizationId,
    },
  };
}

export async function refreshAccessToken(refreshToken: string) {
  let decoded: AuthPayload;
  try {
    decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as AuthPayload;
  } catch {
    throw new AppError(401, "INVALID_REFRESH_TOKEN", "Invalid or expired refresh token");
  }

  const tokenHash = hashToken(refreshToken);
  const stored = await prisma.refreshToken.findUnique({ where: { tokenHash } });
  if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
    throw new AppError(401, "TOKEN_REVOKED", "Refresh token has been revoked or expired");
  }

  const user = await prisma.user.findUnique({ where: { id: decoded.userId } });
  if (!user || !user.isActive) {
    throw new AppError(401, "UNAUTHORIZED", "User account is inactive");
  }

  const payload: AuthPayload = {
    userId: user.id,
    organizationId: user.organizationId,
    role: user.role,
    email: user.email,
  };

  return { accessToken: signAccessToken(payload) };
}

export async function revokeRefreshToken(refreshToken: string) {
  const tokenHash = hashToken(refreshToken);
  await prisma.refreshToken.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}
