import mongoose from "mongoose";

const metricSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true },
    change: { type: String, default: "0%" },
    trend: { type: String, enum: ["up", "down"], default: "up" },
    color: { type: String, default: "text-emerald-600" }
  },
  { timestamps: true }
);

metricSchema.index({ user: 1, label: 1 }, { unique: true });

export const Metric = mongoose.model("Metric", metricSchema);

