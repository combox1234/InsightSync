import { Report } from "../models/Report.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getReports = asyncHandler(async (req, res) => {
  const reports = await Report.find({ user: req.user._id }).sort({ createdAt: -1 });

  res.json({
    success: true,
    data: reports.map((report) => ({
      id: report._id,
      name: report.name,
      type: report.type,
      status: report.status,
      createdAt: report.createdAt,
      downloadUrl: report.downloadUrl
    }))
  });
});

export const createReport = asyncHandler(async (req, res) => {
  const { name, type } = req.validated.body;

  const reportName = name || `Performance Report ${new Date().toLocaleDateString("en-US")}`;
  const reportType = type || "PDF";

  let report = await Report.create({
    user: req.user._id,
    name: reportName,
    type: reportType,
    status: "processing"
  });

  report.status = "ready";
  report.downloadUrl = `/downloads/${report._id}.${reportType.toLowerCase() === "pdf" ? "pdf" : "xlsx"}`;
  report = await report.save();

  res.status(201).json({
    success: true,
    message: "Report generated",
    data: {
      id: report._id,
      name: report.name,
      type: report.type,
      status: report.status,
      createdAt: report.createdAt,
      downloadUrl: report.downloadUrl
    }
  });
});

