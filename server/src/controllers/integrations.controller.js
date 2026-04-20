import { Integration } from "../models/Integration.js";
import { Notification } from "../models/Notification.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getIntegrations = asyncHandler(async (req, res) => {
  const integrations = await Integration.find({ user: req.user._id }).sort({ createdAt: 1 });

  res.json({
    success: true,
    data: integrations.map((item) => ({
      id: item._id,
      provider: item.provider,
      name: item.name,
      status: item.status,
      lastSync: item.lastSync,
      description: item.description
    }))
  });
});

export const updateIntegrationStatus = asyncHandler(async (req, res) => {
  const { id } = req.validated.params;
  const { action } = req.validated.body;

  const integration = await Integration.findOne({ _id: id, user: req.user._id });
  if (!integration) {
    throw new ApiError(404, "Integration not found");
  }

  if (action === "connect") {
    integration.status = "Connected";
    integration.lastSync = new Date();
    await Notification.create({
      user: req.user._id,
      type: "success",
      title: "Integration connected",
      description: `${integration.name} connected successfully.`
    });
  } else if (action === "disconnect") {
    integration.status = "Disconnected";
    await Notification.create({
      user: req.user._id,
      type: "info",
      title: "Integration disconnected",
      description: `${integration.name} was disconnected.`
    });
  } else if (action === "resync") {
    integration.lastSync = new Date();
    if (integration.status !== "Connected") {
      integration.status = "Pending";
    }
    await Notification.create({
      user: req.user._id,
      type: "info",
      title: "Sync requested",
      description: `${integration.name} sync started.`
    });
  }

  const updated = await integration.save();

  res.json({
    success: true,
    data: {
      id: updated._id,
      provider: updated.provider,
      name: updated.name,
      status: updated.status,
      lastSync: updated.lastSync,
      description: updated.description
    }
  });
});

