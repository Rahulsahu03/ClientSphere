import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma";
import { requireAuth } from "../../middleware/auth";
import { recordAuditLog } from "../../lib/audit";

export const automationRouter = Router();
automationRouter.use(requireAuth);

const createRuleSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().max(500).optional(),
  triggerType: z.enum([
    "LEAD_CREATED",
    "LEAD_SCORE_UPDATED",
    "OPPORTUNITY_STAGE_CHANGED",
    "TASK_OVERDUE",
  ]),
  conditions: z.record(z.string(), z.unknown()),
  actions: z.array(
    z.object({
      type: z.enum(["ASSIGN_OWNER", "CREATE_TASK", "SEND_NOTIFICATION", "DELAY_FOLLOWUP"]),
      config: z.record(z.string(), z.unknown()),
    })
  ),
});

automationRouter.get("/rules", async (req, res, next) => {
  try {
    const rules = await prisma.automationRule.findMany({
      where: { organizationId: req.auth!.organizationId },
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { executions: true } },
      },
    });
    res.json({ data: rules });
  } catch (err) {
    next(err);
  }
});

automationRouter.post("/rules", async (req, res, next) => {
  try {
    const input = createRuleSchema.parse(req.body);
    const rule = await prisma.automationRule.create({
      data: {
        organizationId: req.auth!.organizationId,
        name: input.name,
        description: input.description,
        triggerType: input.triggerType,
        conditions: input.conditions as object,
        actions: input.actions as object[],
      },
    });
    await recordAuditLog({
      organizationId: req.auth!.organizationId,
      userId: req.auth!.userId,
      action: "CREATE",
      entityType: "AUTOMATION_RULE",
      entityId: rule.id,
      correlationId: req.correlationId,
    });
    res.status(201).json({ data: rule });
  } catch (err) {
    next(err);
  }
});

automationRouter.get("/executions", async (req, res, next) => {
  try {
    const executions = await prisma.automationExecution.findMany({
      where: { rule: { organizationId: req.auth!.organizationId } },
      orderBy: { executedAt: "desc" },
      take: 50,
      include: { rule: { select: { id: true, name: true } } },
    });
    res.json({ data: executions });
  } catch (err) {
    next(err);
  }
});
