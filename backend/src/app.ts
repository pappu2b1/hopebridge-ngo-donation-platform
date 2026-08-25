import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import morgan from "morgan";
import { env } from "./config/env.js";
import { publicRouter } from "./routes/public.js";
import { adminRouter } from "./routes/admin.js";
import { errors, notFound } from "./middleware/core.js";
const clean = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => !key.startsWith("$") && !key.includes("."))
        .map(([key, item]) => [key, clean(item)]),
    );
  return value;
};
export const app = express();
app.disable("x-powered-by");
app.use(helmet());
app.use(
  cors({
    origin: env.CLIENT_URL.split(",").map((v) => v.trim()),
    credentials: false,
  }),
);
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: "draft-8",
  }),
);
app.use(express.json({ limit: "100kb" }));
app.use((req, _res, next) => {
  req.body = clean(req.body);
  next();
});
if (env.NODE_ENV !== "test") app.use(morgan("combined"));
app.get("/health", (_req, res) =>
  res.json({ status: "ok", service: "hopebridge-api", paymentMode: "demo" }),
);
app.use("/api", publicRouter);
app.use("/api/admin", adminRouter);
app.use(notFound);
app.use(errors);
