import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma";
import { requireAuth } from "../../middleware/auth";
import { AppError } from "../../middleware/error-handler";
import { recordAuditLog } from "../../lib/audit";

export const opportunitiesRouter = Router();
opportunitiesRouter.use(requireAuth);

const createOpportunitySchema = z.object({
  title: z.string().min(1).max(160),
  pipelineId: z.string().min(1),
  stageId: z.string().min(1),
  companyId: z.string().optional(),
  primaryContactId: z.string().optional(),
  expectedRevenue: z.number().nonnegative().default(0),
  probability: z.number().int().min(0).max(100).default(10),
  expectedCloseDate: z.string().datetime().optional(),
  collaboratorIds: z.array(z.string()).optional(),
});

const moveStageSchema = z.object({
  stageId: z.string().min(1),
});

opportunitiesRouter.get("/pipelines", async (req, res, next) => {
  try {
    const pipelines = await prisma.pipeline.findMany({
      where: { organizationId: req.auth!.organizationId },
      include: {
        stages: { orderBy: { order: "asc" } },
      },
    });
    res.json({ data: pipelines });
  } catch (err) {
    next(err);
  }
});

opportunitiesRouter.get("/", async (req, res, next) => {
  try {
    const items = await prisma.opportunity.findMany({
      where: { organizationId: req.auth!.organizationId, deletedAt: null },
      orderBy: { createdAt: "desc" },
      include: {
        stage: true,
        company: { select: { id: true, name: true } },
        primaryContact: { select: { id: true, firstName: true, lastName: true } },
        owner: { select: { id: true, firstName: true, lastName: true } },
        teamMembers: {
          include: { user: { select: { id: true, firstName: true, lastName: true } } },
        },
      },
    });
    res.json({ data: items });
  } catch (err) {
    next(err);
  }
});

opportunitiesRouter.post("/", async (req, res, next) => {
  try {
    const { collaboratorIds, expectedCloseDate, ...input } =
      createOpportunitySchema.parse(req.body);

    const opp = await prisma.opportunity.create({
      data: {
        ...input,
        organizationId: req.auth!.organizationId,
        ownerId: req.auth!.userId,
        expectedCloseDate: expectedCloseDate ? new Date(expectedCloseDate) : null,
        stageHistory: [
          {
            stageId: input.stageId,
            changedAt: new Date().toISOString(),
            changedBy: req.auth!.userId,
          },
        ],
        ...(collaboratorIds && collaboratorIds.length > 0
          ? {
              teamMembers: {
                create: collaboratorIds.map((userId) => ({
                  userId,
                  role: "COLLABORATOR",
                })),
              },
            }
          : {}),
      },
      include: { stage: true },
    });

    await recordAuditLog({
      organizationId: req.auth!.organizationId,
      userId: req.auth!.userId,
      action: "CREATE",
      entityType: "OPPORTUNITY",
      entityId: opp.id,
      correlationId: req.correlationId,
    });
    res.status(201).json({ data: opp });
  } catch (err) {
    next(err);
  }
});

opportunitiesRouter.patch("/:id/stage", async (req, res, next) => {
  try {
    const { stageId } = moveStageSchema.parse(req.body);
    const existing = await prisma.opportunity.findFirst({
      where: {
        id: req.params.id,
        organizationId: req.auth!.organizationId,
        deletedAt: null,
      },
      include: { stage: true },
    });
    if (!existing) throw new AppError(404, "NOT_FOUND", "Opportunity not found");

    const targetStage = await prisma.pipelineStage.findFirst({
      where: { id: stageId, pipelineId: existing.pipelineId },
    });
    if (!targetStage) {
      throw new AppError(400, "INVALID_STAGE", "Target stage does not belong to this pipeline");
    }

    const history = Array.isArray(existing.stageHistory) ? existing.stageHistory : [];
    const updated = await prisma.opportunity.update({
      where: { id: existing.id },
      data: {
        stageId: targetStage.id,
        probability: targetStage.probability,
        stageHistory: [
          ...history,
          {
            fromStageId: existing.stageId,
            toStageId: targetStage.id,
            changedAt: new Date().toISOString(),
            changedBy: req.auth!.userId,
          },
        ],
      },
      include: { stage: true },
    });

    await recordAuditLog({
      organizationId: req.auth!.organizationId,
      userId: req.auth!.userId,
      action: "STAGE_CHANGE",
      entityType: "OPPORTUNITY",
      entityId: updated.id,
      changes: { from: existing.stage.name, to: targetStage.name },
      correlationId: req.correlationId,
    });
    res.json({ data: updated });
  } catch (err) {
    next(err);
  }
});
