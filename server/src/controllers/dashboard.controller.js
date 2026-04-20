import { Integration } from "../models/Integration.js";
import { Metric } from "../models/Metric.js";
import { Notification } from "../models/Notification.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getDashboard = asyncHandler(async (req, res) => {
  const [metrics, activeIntegrations, recentNotifications] = await Promise.all([
    Metric.find({ user: req.user._id }).sort({ createdAt: 1 }),
    Integration.find({ user: req.user._id }).sort({ updatedAt: -1 }).limit(3),
    Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(3)
  ]);

  res.json({
    success: true,
    data: {
      metrics: metrics.map((metric) => ({
        id: metric._id,
        label: metric.label,
        value: metric.value,
        change: metric.change,
        trend: metric.trend,
        color: metric.color
      })),
      activeIntegrations: activeIntegrations.map((tool) => ({
        id: tool._id,
        provider: tool.provider,
        name: tool.name,
        status: tool.status,
        lastSync: tool.lastSync
      })),
      recentNotifications: recentNotifications.map((item) => ({
        id: item._id,
        type: item.type,
        title: item.title,
        description: item.description,
        isNew: item.isNew,
        createdAt: item.createdAt
      }))
    }
  });
});

