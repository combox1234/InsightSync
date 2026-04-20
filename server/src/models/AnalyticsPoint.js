import mongoose from "mongoose";

const analyticsPointSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    date: { type: Date, required: true },
    revenue: { type: Number, default: 0 },
    users: { type: Number, default: 0 }
  },
  { timestamps: true }
);

analyticsPointSchema.index({ user: 1, date: 1 }, { unique: true });

export const AnalyticsPoint = mongoose.model("AnalyticsPoint", analyticsPointSchema);

