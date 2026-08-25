import "dotenv/config";
import { z } from "zod";
const schema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce.number().default(4000),
  MONGODB_URI: z
    .string()
    .min(1)
    .default("mongodb://127.0.0.1:27017/hopebridge_demo"),
  JWT_SECRET: z
    .string()
    .min(32)
    .default("development-only-secret-change-me-now"),
  JWT_EXPIRES_IN: z.string().default("8h"),
  CLIENT_URL: z.string().default("http://localhost:5173"),
  DEMO_MODE: z
    .string()
    .default("true")
    .transform((v) => v === "true"),
  DEMO_ADMIN_EMAIL: z.string().email().default("admin@hopebridge.demo"),
  DEMO_ADMIN_PASSWORD: z.string().min(10).default("HopeBridgeDemo123!"),
});
export const env = schema.parse(process.env);
