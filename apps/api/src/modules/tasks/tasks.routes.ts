import { Router } from "express";
import { z } from "zod";
import { LeadPriority, TaskStatus } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { requireAuth } from "../../middleware/auth";
import { AppError } from "../../middleware/error-handler";

export const tasksRouter = Router();
tasksRouter.use(requireAuth);

const createTaskSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  dueDate: z.string().datetime().optional(),
  priority: z.nativeEnum(LeadPriority).default(LeadPriority.MEDIUM),
  status: z.nativeEnum(TaskStatus).default(TaskStatus.TODO),
  leadId: z.string().optional(),
  contactId: z.string().optional(),
  companyId: z.string().optional(),
  opportunityId: z.string().optional(),
});

tasksRouter.get("/", async (req, res, next) => {
  try {
    const overdueOnly = req.query.overdue === "true";
    const items = await prisma.task.findMany({
      where: {
        organizationId: req.auth!.organizationId,
        ...(overdueOnly
          ? {
              dueDate: { lt: new Date() },
              status: { notIn: [TaskStatus.COMPLETED, TaskStatus.CANCELLED] },
            }
          : {}),
      },
      orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
      take: 50,
      include: {
        assignee: { select: { id: true, firstName: true, lastName: true } },
      },
    });
    res.json({ data: items });
  } catch (err) {
    next(err);
  }
});

tasksRouter.post("/", async (req, res, next) => {
  try {
    const { dueDate, ...input } = createTaskSchema.parse(req.body);
    const task = await prisma.task.create({
      data: {
        ...input,
        organizationId: req.auth!.organizationId,
        assigneeId: req.auth!.userId,
        dueDate: dueDate ? new Date(dueDate) : null,
      },
    });
    res.status(201).json({ data: task });
  } catch (err) {
    next(err);
  }
});

tasksRouter.patch("/:id", async (req, res, next) => {
  try {
    const existing = await prisma.task.findFirst({
      where: { id: req.params.id, organizationId: req.auth!.organizationId },
    });
    if (!existing) throw new AppError(404, "NOT_FOUND", "Task not found");

    const status = req.body.status as TaskStatus | undefined;
    const updated = await prisma.task.update({
      where: { id: existing.id },
      data: { ...(status ? { status } : {}) },
    });
    res.json({ data: updated });
  } catch (err) {
    next(err);
  }
});
