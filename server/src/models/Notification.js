import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: ["alert", "success", "info"], default: "info" },
    title: { type: String, required: true },
    description: { type: String, required: true },
    isNew: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export const Notification = mongoose.model("Notification", notificationSchema);

