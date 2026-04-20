import express from "express";
import { z } from "zod";
import { getIntegrations, updateIntegrationStatus } from "../controllers/integrations.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

const updateIntegrationSchema = z.object({
  params: z.object({
    id: z.string().min(1)
  }),
  body: z.object({
    action: z.enum(["connect", "disconnect", "resync"])
  }),
  query: z.object({}).optional()
});

router.get("/", requireAuth, getIntegrations);
router.patch("/:id", requireAuth, validate(updateIntegrationSchema), updateIntegrationStatus);

export default router;

