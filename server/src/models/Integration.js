import mongoose from "mongoose";

const integrationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    provider: { type: String, required: true, enum: ["ga4", "meta", "crm", "excel"] },
    name: { type: String, required: true },
    status: { type: String, enum: ["Connected", "Pending", "Disconnected"], default: "Disconnected" },
    lastSync: { type: Date, default: null },
    description: {
      type: String,
      default: "Import campaign performance, events, and attribution data automatically."
    }
  },
  { timestamps: true }
);

integrationSchema.index({ user: 1, provider: 1 }, { unique: true });

export const Integration = mongoose.model("Integration", integrationSchema);

