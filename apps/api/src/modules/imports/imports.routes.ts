import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../lib/prisma";
import { requireAuth } from "../../middleware/auth";
import { recordAuditLog } from "../../lib/audit";

export const importsRouter = Router();
importsRouter.use(requireAuth);

const validateImportSchema = z.object({
  entityType: z.enum(["LEAD", "CONTACT", "COMPANY"]).default("LEAD"),
  fileName: z.string().min(1),
  rows: z.array(z.record(z.string(), z.string())).min(1).max(1000),
});

importsRouter.get("/", async (req, res, next) => {
  try {
    const jobs = await prisma.importJob.findMany({
      where: { organizationId: req.auth!.organizationId },
      orderBy: { createdAt: "desc" },
      take: 20,
    });
    res.json({ data: jobs });
  } catch (err) {
    next(err);
  }
});

importsRouter.post("/validate-and-import", async (req, res, next) => {
  try {
    const input = validateImportSchema.parse(req.body);
    const organizationId = req.auth!.organizationId;

    const existingLeads = await prisma.lead.findMany({
      where: { organizationId, deletedAt: null },
      select: { id: true, email: true },
    });
    const existingEmails = new Set(existingLeads.map((l) => l.email.toLowerCase()));

    let validRows = 0;
    let invalidRows = 0;
    let duplicateRows = 0;

    const recordsData = input.rows.map((row, idx) => {
      const email = (row.email || "").trim().toLowerCase();
      const firstName = (row.firstName || "").trim();
      const lastName = (row.lastName || "").trim();
      const errors: string[] = [];

      if (!firstName) errors.push("Missing firstName");
      if (!lastName) errors.push("Missing lastName");
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.push("Invalid email");
      }

      const isValid = errors.length === 0;
      const isDuplicate = isValid && existingEmails.has(email);

      if (!isValid) invalidRows++;
      else if (isDuplicate) duplicateRows++;
      else {
        validRows++;
        existingEmails.add(email);
      }

      return {
        rowNumber: idx + 1,
        rawData: row,
        isValid,
        isDuplicate,
        errors: errors.length > 0 ? errors : undefined,
      };
    });

    const job = await prisma.importJob.create({
      data: {
        organizationId,
        entityType: input.entityType,
        fileName: input.fileName,
        status: "COMPLETED",
        totalRows: input.rows.length,
        validRows,
        invalidRows,
        duplicateRows,
        records: { create: recordsData },
      },
      include: { records: true },
    });

    await recordAuditLog({
      organizationId,
      userId: req.auth!.userId,
      action: "CSV_IMPORT",
      entityType: "IMPORT_JOB",
      entityId: job.id,
      changes: { totalRows: job.totalRows, validRows, invalidRows, duplicateRows },
      correlationId: req.correlationId,
    });

    res.status(201).json({ data: job });
  } catch (err) {
    next(err);
  }
});

importsRouter.get("/duplicates", async (req, res, next) => {
  try {
    const candidates = await prisma.duplicateCandidate.findMany({
      where: { organizationId: req.auth!.organizationId, status: "PENDING" },
      orderBy: { confidence: "desc" },
      take: 50,
    });
    res.json({ data: candidates });
  } catch (err) {
    next(err);
  }
});
