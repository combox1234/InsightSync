import express from "express";
import { z } from "zod";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead
} from "../controllers/notifications.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

const notificationIdSchema = z.object({
  params: z.object({
    id: z.string().min(1)
  }),
  body: z.object({}).optional(),
  query: z.object({}).optional()
});

router.get("/", requireAuth, getNotifications);
router.patch("/read-all", requireAuth, markAllNotificationsRead);
router.patch("/:id/read", requireAuth, validate(notificationIdSchema), markNotificationRead);

export default router;

