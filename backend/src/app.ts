import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import { env } from "./config/env";
import { errorHandler } from "./middleware/error.middleware";
import { authRouter } from "./modules/auth/auth.routes";
import { clientsRouter } from "./modules/clients/clients.routes";
import { campaignsRouter } from "./modules/campaigns/campaigns.routes";
import { contentRouter } from "./modules/content/content.routes";
import { reportsRouter } from "./modules/reports/reports.routes";
import { reviewRouter } from "./modules/review/review.routes";
import { uploadsRouter } from "./modules/uploads/uploads.routes";

export const app = express();

const allowedOrigins = env.FRONTEND_URL.split(",")
  .map((o) => o.trim())
  .filter(Boolean);

if (env.NODE_ENV === "development") {
  for (const devOrigin of ["http://localhost:3000", "http://localhost:3001"]) {
    if (!allowedOrigins.includes(devOrigin)) {
      allowedOrigins.push(devOrigin);
    }
  }
}

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());
app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api", apiLimiter);

app.get("/health", (_req, res) => {
  res.json({
    success: true,
    service: "codezela-portal-backend",
    status: "ok",
  });
});

const reviewLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
});

// Admin API routes
app.use("/api/admin/auth", authRouter);
app.use("/api/admin/clients", clientsRouter);
app.use("/api/admin/campaigns", campaignsRouter);
app.use("/api/admin/content", contentRouter);
app.use("/api/admin/reports", reportsRouter);
app.use("/api/admin/uploads", uploadsRouter);

// Public token-gated Client Review API routes
app.use("/api/review", reviewLimiter, reviewRouter);

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: { code: "NOT_FOUND", message: "Route not found" },
  });
});

app.use(errorHandler);
