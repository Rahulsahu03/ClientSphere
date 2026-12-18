import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z
    .string()
    .default("postgresql://clientsphere:clientsphere_dev@localhost:5432/clientsphere?schema=public"),
  REDIS_URL: z.string().default("redis://localhost:6379"),
  JWT_ACCESS_SECRET: z.string().min(8).default("dev-access-secret-clientsphere"),
  JWT_REFRESH_SECRET: z.string().min(8).default("dev-refresh-secret-clientsphere"),
  JWT_ACCESS_EXPIRES_IN: z.string().default("15m"),
  JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),
  CORS_ORIGIN: z.string().default("http://localhost:3000"),
  AI_PROVIDER: z.enum(["mock", "openai"]).default("mock"),
  AI_MODEL: z.string().default("clientsphere-mock-v1"),
  INTELLIGENCE_SERVICE_URL: z.string().default("http://localhost:8000"),
});

export const env = envSchema.parse(process.env);
