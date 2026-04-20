import express from "express";
import { z } from "zod";
import { getProfile, updateProfile } from "../controllers/profile.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

const updateProfileSchema = z.object({
  params: z.object({}).optional(),
  query: z.object({}).optional(),
  body: z.object({
    name: z.string().min(2).max(120).optional(),
    role: z
      .enum(["Marketing Lead", "Marketing Executive", "Business Analyst", "Founder", "Business Owner"])
      .optional(),
    preferences: z
      .object({
        emailAlerts: z.boolean().optional(),
        darkMode: z.boolean().optional()
      })
      .optional()
  })
});

router.get("/", requireAuth, getProfile);
router.put("/", requireAuth, validate(updateProfileSchema), updateProfile);

export default router;

