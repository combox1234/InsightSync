import express from "express";
import { z } from "zod";
import { getAnalytics } from "../controllers/analytics.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

const analyticsQuerySchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z.object({
    from: z.string().optional(),
    to: z.string().optional()
  })
});

router.get("/", requireAuth, validate(analyticsQuerySchema), getAnalytics);

export default router;

