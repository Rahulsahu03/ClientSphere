import { Router } from "express";
import { z } from "zod";
import { ActivityType } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { requireAuth } from "../../middleware/auth";

export const activitiesRouter = Router();
activitiesRouter.use(requireAuth);

const createActivitySchema = z.object({
  type: z.nativeEnum(ActivityType),
  subject: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  completed: z.boolean().default(false),
  leadId: z.string().optional(),
  contactId: z.string().optional(),
  companyId: z.string().optional(),
  opportunityId: z.string().optional(),
});

activitiesRouter.get("/", async (req, res, next) => {
  try {
    const items = await prisma.activity.findMany({
      where: { organizationId: req.auth!.organizationId },
      orderBy: { occurredAt: "desc" },
      take: 50,
      include: {
        owner: { select: { id: true, firstName: true, lastName: true } },
      },
    });
    res.json({ data: items });
  } catch (err) {
    next(err);
  }
});

activitiesRouter.post("/", async (req, res, next) => {
  try {
    const input = createActivitySchema.parse(req.body);
    const activity = await prisma.activity.create({
      data: {
        ...input,
        organizationId: req.auth!.organizationId,
        ownerId: req.auth!.userId,
      },
    });
    res.status(201).json({ data: activity });
  } catch (err) {
    next(err);
  }
});
