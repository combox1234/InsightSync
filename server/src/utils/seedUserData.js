import { AnalyticsPoint } from "../models/AnalyticsPoint.js";
import { Integration } from "../models/Integration.js";
import { Metric } from "../models/Metric.js";
import { Notification } from "../models/Notification.js";
import { Report } from "../models/Report.js";

function daysAgo(count) {
  const date = new Date();
  date.setDate(date.getDate() - count);
  return date;
}

export async function seedUserData(userId) {
  const [metricCount, analyticsCount, integrationCount, reportCount, notificationCount] = await Promise.all([
    Metric.countDocuments({ user: userId }),
    AnalyticsPoint.countDocuments({ user: userId }),
    Integration.countDocuments({ user: userId }),
    Report.countDocuments({ user: userId }),
    Notification.countDocuments({ user: userId })
  ]);

  if (metricCount === 0) {
    await Metric.insertMany([
      { user: userId, label: "Total Revenue", value: "$124,592", change: "+12.5%", trend: "up", color: "text-emerald-600" },
      { user: userId, label: "Ad Spend", value: "$18,200", change: "-2.4%", trend: "down", color: "text-rose-600" },
      { user: userId, label: "New Leads", value: "1,482", change: "+18.2%", trend: "up", color: "text-emerald-600" },
      { user: userId, label: "Conv. Rate", value: "3.24%", change: "+0.8%", trend: "up", color: "text-emerald-600" }
    ]);
  }

  if (analyticsCount === 0) {
    const series = [
      { offset: 30, revenue: 4200, users: 1200 },
      { offset: 25, revenue: 3800, users: 1100 },
      { offset: 20, revenue: 5100, users: 1450 },
      { offset: 15, revenue: 4900, users: 1300 },
      { offset: 10, revenue: 6200, users: 1800 },
      { offset: 5, revenue: 7500, users: 2100 },
      { offset: 0, revenue: 6800, users: 1950 }
    ];

    await AnalyticsPoint.insertMany(
      series.map((item) => ({
        user: userId,
        date: daysAgo(item.offset),
        revenue: item.revenue,
        users: item.users
      }))
    );
  }

  if (integrationCount === 0) {
    await Integration.insertMany([
      {
        user: userId,
        provider: "ga4",
        name: "Google Analytics 4",
        status: "Connected",
        lastSync: daysAgo(0)
      },
      {
        user: userId,
        provider: "meta",
        name: "Meta Ads Manager",
        status: "Connected",
        lastSync: daysAgo(0)
      },
      {
        user: userId,
        provider: "crm",
        name: "Salesforce CRM",
        status: "Pending",
        lastSync: null
      },
      {
        user: userId,
        provider: "excel",
        name: "Excel / Sheets",
        status: "Disconnected",
        lastSync: null
      }
    ]);
  }

  if (reportCount === 0) {
    await Report.insertMany([
      {
        user: userId,
        name: "Q1 Marketing Performance",
        type: "PDF",
        status: "ready",
        downloadUrl: "/downloads/q1-marketing-performance.pdf",
        createdAt: daysAgo(4),
        updatedAt: daysAgo(4)
      },
      {
        user: userId,
        name: "Weekly Ad Spend Analysis",
        type: "Excel",
        status: "ready",
        downloadUrl: "/downloads/weekly-ad-spend-analysis.xlsx",
        createdAt: daysAgo(8),
        updatedAt: daysAgo(8)
      },
      {
        user: userId,
        name: "Lead Conversion Audit",
        type: "PDF",
        status: "ready",
        downloadUrl: "/downloads/lead-conversion-audit.pdf",
        createdAt: daysAgo(12),
        updatedAt: daysAgo(12)
      }
    ]);
  }

  if (notificationCount === 0) {
    await Notification.insertMany([
      {
        user: userId,
        type: "alert",
        title: "Meta Ads budget alert",
        description: "Campaign 'Summer Sale' has reached 90% of daily budget.",
        createdAt: daysAgo(0),
        updatedAt: daysAgo(0)
      },
      {
        user: userId,
        type: "success",
        title: "Reports ready",
        description: "Weekly Performance Report has been generated and is ready to download.",
        createdAt: daysAgo(0),
        updatedAt: daysAgo(0)
      },
      {
        user: userId,
        type: "info",
        title: "Integration success",
        description: "Google Analytics 4 has successfully completed its first sync.",
        isNew: false,
        createdAt: daysAgo(1),
        updatedAt: daysAgo(1)
      }
    ]);
  }
}

