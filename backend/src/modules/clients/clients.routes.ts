import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../config/prisma";
import { requireAdmin } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import { AppError } from "../../utils/app-error";

export const clientsRouter = Router();
clientsRouter.use(requireAdmin);

const createClientSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(120),
    industry: z.string().trim().min(2).max(120),
    contactName: z.string().trim().min(2).max(120),
    contactEmail: z.string().trim().email(),
    handle: z.string().trim().min(1).max(80),
  }),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough(),
});

const updateClientSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(120).optional(),
    industry: z.string().trim().min(2).max(120).optional(),
    contactName: z.string().trim().min(2).max(120).optional(),
    contactEmail: z.string().trim().email().optional(),
    handle: z.string().trim().min(1).max(80).optional(),
  }),
  query: z.object({}).passthrough(),
  params: z.object({ clientId: z.string().min(1) }),
});

clientsRouter.get("/", async (req, res, next) => {
  try {
    const search =
      typeof req.query.search === "string" ? req.query.search.trim() : "";

    const clients = await prisma.client.findMany({
      where: search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { industry: { contains: search, mode: "insensitive" } },
              { contactName: { contains: search, mode: "insensitive" } },
            ],
          }
        : undefined,
      include: {
        campaigns: {
          include: {
            contentItems: {
              select: { id: true, currentStatus: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({ success: true, data: { clients } });
  } catch (err) {
    next(err);
  }
});

clientsRouter.post(
  "/",
  validate(createClientSchema),
  async (req, res, next) => {
    try {
      const client = await prisma.client.create({
        data: req.body,
      });
      res.status(201).json({ success: true, data: { client } });
    } catch (err) {
      next(err);
    }
  }
);

clientsRouter.get("/:clientId", async (req, res, next) => {
  try {
    const client = await prisma.client.findUnique({
      where: { id: req.params.clientId },
      include: {
        campaigns: {
          orderBy: [{ year: "desc" }, { month: "desc" }],
          include: {
            reviewLinks: {
              orderBy: { createdAt: "desc" },
              select: {
                id: true,
                isRevoked: true,
                expiresAt: true,
                createdAt: true,
                revokedAt: true,
              },
            },
            contentItems: {
              orderBy: { plannedPublicationAt: "asc" },
            },
          },
        },
      },
    });

    if (!client) {
      throw new AppError("Client not found", 404, "CLIENT_NOT_FOUND");
    }

    res.json({ success: true, data: { client } });
  } catch (err) {
    next(err);
  }
});

clientsRouter.patch(
  "/:clientId",
  validate(updateClientSchema),
  async (req, res, next) => {
    try {
      const clientId = String(req.params.clientId);
      const client = await prisma.client.update({
        where: { id: clientId },
        data: req.body,
      });
      res.json({ success: true, data: { client } });
    } catch (err) {
      next(err);
    }
  }
);
