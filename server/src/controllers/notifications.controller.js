import { Notification } from "../models/Notification.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 });

  res.json({
    success: true,
    data: notifications.map((item) => ({
      id: item._id,
      type: item.type,
      title: item.title,
      description: item.description,
      isNew: item.isNew,
      createdAt: item.createdAt
    }))
  });
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  const { id } = req.validated.params;

  const notification = await Notification.findOne({ _id: id, user: req.user._id });
  if (!notification) {
    throw new ApiError(404, "Notification not found");
  }

  notification.isNew = false;
  await notification.save();

  res.json({
    success: true,
    data: {
      id: notification._id,
      isNew: notification.isNew
    }
  });
});

export const markAllNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, isNew: true }, { $set: { isNew: false } });

  res.json({
    success: true,
    message: "All notifications marked as read"
  });
});

