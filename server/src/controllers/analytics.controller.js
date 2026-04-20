import { AnalyticsPoint } from "../models/AnalyticsPoint.js";
import { asyncHandler } from "../utils/asyncHandler.js";

function toDateOrDefault(value, fallback) {
  const parsed = value ? new Date(value) : fallback;
  if (Number.isNaN(parsed.getTime())) {
    return fallback;
  }
  return parsed;
}

export const getAnalytics = asyncHandler(async (req, res) => {
  const now = new Date();
  const startDefault = new Date();
  startDefault.setDate(now.getDate() - 30);

  const start = toDateOrDefault(req.validated.query.from, startDefault);
  const end = toDateOrDefault(req.validated.query.to, now);

  const points = await AnalyticsPoint.find({
    user: req.user._id,
    date: { $gte: start, $lte: end }
  }).sort({ date: 1 });

  const totalUsers = points.reduce((acc, item) => acc + item.users, 0);
  const totalRevenue = points.reduce((acc, item) => acc + item.revenue, 0);
  const avgSession = "4m 12s";
  const bounceRate = "24.8%";

  res.json({
    success: true,
    data: {
      points: points.map((point) => ({
        id: point._id,
        date: point.date,
        revenue: point.revenue,
        users: point.users
      })),
      summary: {
        totalUsers,
        totalRevenue,
        avgSession,
        bounceRate
      }
    }
  });
});

