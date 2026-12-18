import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma";
import { requireAuth } from "../../middleware/auth";
import { AppError } from "../../middleware/error-handler";
import { recordAuditLog } from "../../lib/audit";

export const contactsRouter = Router();
contactsRouter.use(requireAuth);

const createContactSchema = z.object({
  firstName: z.string().min(1).max(80),
  lastName: z.string().min(1).max(80),
  email: z.string().email(),
  phone: z.string().max(40).optional(),
  title: z.string().max(100).optional(),
  companyIds: z.array(z.string()).optional(),
});

contactsRouter.get("/", async (req, res, next) => {
  try {
    const organizationId = req.auth!.organizationId;
    const search = (req.query.search as string) || "";
    const where = {
      organizationId,
      deletedAt: null,
      ...(search
        ? {
            OR: [
              { firstName: { contains: search, mode: "insensitive" as const } },
              { lastName: { contains: search, mode: "insensitive" as const } },
              { email: { contains: search, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const items = await prisma.contact.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        companies: {
          include: { company: { select: { id: true, name: true } } },
        },
        owner: { select: { id: true, firstName: true, lastName: true } },
      },
    });
    res.json({ data: items });
  } catch (err) {
    next(err);
  }
});

contactsRouter.post("/", async (req, res, next) => {
  try {
    const { companyIds, ...input } = createContactSchema.parse(req.body);
    const contact = await prisma.contact.create({
      data: {
        ...input,
        organizationId: req.auth!.organizationId,
        ownerId: req.auth!.userId,
        dedupKey: input.email.trim().toLowerCase(),
        ...(companyIds && companyIds.length > 0
          ? {
              companies: {
                create: companyIds.map((companyId, idx) => ({
                  companyId,
                  isPrimary: idx === 0,
                })),
              },
            }
          : {}),
      },
      include: {
        companies: { include: { company: { select: { id: true, name: true } } } },
      },
    });
    await recordAuditLog({
      organizationId: req.auth!.organizationId,
      userId: req.auth!.userId,
      action: "CREATE",
      entityType: "CONTACT",
      entityId: contact.id,
      correlationId: req.correlationId,
    });
    res.status(201).json({ data: contact });
  } catch (err) {
    next(err);
  }
});

contactsRouter.get("/:id", async (req, res, next) => {
  try {
    const contact = await prisma.contact.findFirst({
      where: {
        id: req.params.id,
        organizationId: req.auth!.organizationId,
        deletedAt: null,
      },
      include: {
        companies: { include: { company: true } },
        opportunities: true,
        activities: { orderBy: { occurredAt: "desc" }, take: 20 },
      },
    });
    if (!contact) throw new AppError(404, "NOT_FOUND", "Contact not found");
    res.json({ data: contact });
  } catch (err) {
    next(err);
  }
});
