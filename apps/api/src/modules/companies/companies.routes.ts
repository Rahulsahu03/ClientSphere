import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma";
import { requireAuth } from "../../middleware/auth";
import { AppError } from "../../middleware/error-handler";
import { recordAuditLog } from "../../lib/audit";

export const companiesRouter = Router();
companiesRouter.use(requireAuth);

const createCompanySchema = z.object({
  name: z.string().min(1).max(160),
  industry: z.string().max(80).optional(),
  website: z.string().url().optional().or(z.literal("")),
  domain: z.string().max(120).optional(),
  location: z.string().max(120).optional(),
  employees: z.number().int().positive().optional(),
});

companiesRouter.get("/", async (req, res, next) => {
  try {
    const organizationId = req.auth!.organizationId;
    const search = (req.query.search as string) || "";
    const where = {
      organizationId,
      deletedAt: null,
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" as const } },
              { industry: { contains: search, mode: "insensitive" as const } },
              { domain: { contains: search, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const items = await prisma.company.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        _count: { select: { contacts: true, opportunities: true } },
        owner: { select: { id: true, firstName: true, lastName: true } },
      },
    });
    res.json({ data: items });
  } catch (err) {
    next(err);
  }
});

companiesRouter.post("/", async (req, res, next) => {
  try {
    const input = createCompanySchema.parse(req.body);
    const company = await prisma.company.create({
      data: {
        ...input,
        website: input.website || null,
        organizationId: req.auth!.organizationId,
        ownerId: req.auth!.userId,
        dedupKey: (input.domain || input.name).trim().toLowerCase(),
      },
    });
    await recordAuditLog({
      organizationId: req.auth!.organizationId,
      userId: req.auth!.userId,
      action: "CREATE",
      entityType: "COMPANY",
      entityId: company.id,
      correlationId: req.correlationId,
    });
    res.status(201).json({ data: company });
  } catch (err) {
    next(err);
  }
});

companiesRouter.get("/:id", async (req, res, next) => {
  try {
    const company = await prisma.company.findFirst({
      where: {
        id: req.params.id,
        organizationId: req.auth!.organizationId,
        deletedAt: null,
      },
      include: {
        contacts: { include: { contact: true } },
        opportunities: { include: { stage: true } },
        activities: { orderBy: { occurredAt: "desc" }, take: 20 },
      },
    });
    if (!company) throw new AppError(404, "NOT_FOUND", "Company not found");
    res.json({ data: company });
  } catch (err) {
    next(err);
  }
});
