import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { env } from "./config/env";
import { correlationMiddleware } from "./middleware/correlation";
import { errorHandler } from "./middleware/error-handler";
import { prisma } from "./lib/prisma";
import { authRouter } from "./modules/auth/auth.routes";
import { leadsRouter } from "./modules/leads/leads.routes";
import { contactsRouter } from "./modules/contacts/contacts.routes";
import { companiesRouter } from "./modules/companies/companies.routes";
import { opportunitiesRouter } from "./modules/opportunities/opportunities.routes";
import { activitiesRouter } from "./modules/activities/activities.routes";
import { tasksRouter } from "./modules/tasks/tasks.routes";
import { importsRouter } from "./modules/imports/imports.routes";
import { automationRouter } from "./modules/automation/automation.routes";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(","),
      credentials: true,
    })
  );
  app.use(express.json({ limit: "2mb" }));
  app.use(correlationMiddleware);

  app.use(
    rateLimit({
      windowMs: 60 * 1000,
      max: 200,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "clientsphere-api" });
  });

  app.get("/ready", async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({ status: "ready", database: "connected" });
    } catch {
      res.status(503).json({ status: "not_ready", database: "disconnected" });
    }
  });

  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/leads", leadsRouter);
  app.use("/api/v1/contacts", contactsRouter);
  app.use("/api/v1/companies", companiesRouter);
  app.use("/api/v1/opportunities", opportunitiesRouter);
  app.use("/api/v1/activities", activitiesRouter);
  app.use("/api/v1/tasks", tasksRouter);
  app.use("/api/v1/imports", importsRouter);
  app.use("/api/v1/automation", automationRouter);

  app.use(errorHandler);

  return app;
}
