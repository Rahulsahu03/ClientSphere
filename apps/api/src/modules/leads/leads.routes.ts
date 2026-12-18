import { Router } from "express";
import { z } from "zod";
import { LeadPriority, LeadStatus, UserRole } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { requireAuth, requireRole } from "../../middleware/auth";
import { AppError } from "../../middleware/error-handler";
import { recordAuditLog } from "../../lib/audit";

export const leadsRouter = Router();
leadsRouter.use(requireAuth);

const createLeadSchema = z.object({
  firstName: z.string().min(1).max(80),
  lastName: z.string().min(1).max(80),
  email: z.string().email(),
  phone: z.string().max(40).optional(),
  companyName: z.string().max(120).optional(),
  source: z.string().max(60).default("WEBSITE"),
  status: z.nativeEnum(LeadStatus).default(LeadStatus.NEW),
  priority: z.nativeEnum(LeadPriority).default(LeadPriority.MEDIUM),
  score: z.number().int().min(0).max(100).default(0),
});

const updateLeadSchema = createLeadSchema.partial();

leadsRouter.get("/", async (req, res, next) => {
  try {
    const organizationId = req.auth!.organizationId;
    const search = (req.query.search as string) || "";
    const status = req.query.status as LeadStatus | undefined;
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));

    const where = {
      organizationId,
      deletedAt: null,
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { firstName: { contains: search, mode: "insensitive" as const } },
              { lastName: { contains: search, mode: "insensitive" as const } },
              { email: { contains: search, mode: "insensitive" as const } },
              { companyName: { contains: search, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.lead.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          owner: { select: { id: true, firstName: true, lastName: true, email: true } },
        },
      }),
      prisma.lead.count({ where }),
    ]);

    res.json({ data: items, meta: { page, limit, total } });
  } catch (err) {
    next(err);
  }
});

leadsRouter.get("/:id", async (req, res, next) => {
  try {
    const lead = await prisma.lead.findFirst({
      where: {
        id: req.params.id,
        organizationId: req.auth!.organizationId,
        deletedAt: null,
      },
      include: {
        owner: { select: { id: true, firstName: true, lastName: true, email: true } },
        activities: { orderBy: { occurredAt: "desc" }, take: 20 },
        tasks: { orderBy: { dueDate: "asc" }, take: 20 },
      },
    });
    if (!lead) throw new AppError(404, "NOT_FOUND", "Lead not found");
    res.json({ data: lead });
  } catch (err) {
    next(err);
  }
});

leadsRouter.post("/", async (req, res, next) => {
  try {
    const input = createLeadSchema.parse(req.body);
    const dedupKey = input.email.trim().toLowerCase();
    const lead = await prisma.lead.create({
      data: {
        ...input,
        organizationId: req.auth!.organizationId,
        ownerId: req.auth!.userId,
        dedupKey,
      },
    });
    await recordAuditLog({
      organizationId: req.auth!.organizationId,
      userId: req.auth!.userId,
      action: "CREATE",
      entityType: "LEAD",
      entityId: lead.id,
      correlationId: req.correlationId,
    });
    res.status(201).json({ data: lead });
  } catch (err) {
    next(err);
  }
});

leadsRouter.patch("/:id", async (req, res, next) => {
  try {
    const input = updateLeadSchema.parse(req.body);
    const existing = await prisma.lead.findFirst({
      where: { id: String(req.params.id), organizationId: req.auth!.organizationId, deletedAt: null },
    });
    if (!existing) throw new AppError(404, "NOT_FOUND", "Lead not found");

    const updated = await prisma.lead.update({
      where: { id: existing.id },
      data: {
        ...input,
        ...(input.email ? { dedupKey: input.email.trim().toLowerCase() } : {}),
      },
    });
    await recordAuditLog({
      organizationId: req.auth!.organizationId,
      userId: req.auth!.userId,
      action: "UPDATE",
      entityType: "LEAD",
      entityId: updated.id,
      changes: input,
      correlationId: req.correlationId,
    });
    res.json({ data: updated });
  } catch (err) {
    next(err);
  }
});

leadsRouter.delete(
  "/:id",
  requireRole(UserRole.CRM_ADMIN, UserRole.SALES_MANAGER),
  async (req, res, next) => {
    try {
      const existing = await prisma.lead.findFirst({
        where: { id: String(req.params.id), organizationId: req.auth!.organizationId, deletedAt: null },
      });
      if (!existing) throw new AppError(404, "NOT_FOUND", "Lead not found");

      await prisma.lead.update({
        where: { id: existing.id },
        data: { deletedAt: new Date() },
      });
      await recordAuditLog({
        organizationId: req.auth!.organizationId,
        userId: req.auth!.userId,
        action: "DELETE",
        entityType: "LEAD",
        entityId: existing.id,
        correlationId: req.correlationId,
      });
      res.json({ data: { deleted: true } });
    } catch (err) {
      next(err);
    }
  }
);
