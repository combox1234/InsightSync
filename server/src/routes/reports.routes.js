import express from "express";
import { z } from "zod";
import { createReport, getReports } from "../controllers/reports.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

const createReportSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(200).optional(),
    type: z.enum(["PDF", "Excel"]).optional()
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional()
});

router.get("/", requireAuth, getReports);
router.post("/", requireAuth, validate(createReportSchema), createReport);

export default router;

