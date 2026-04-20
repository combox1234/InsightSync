import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ["PDF", "Excel"], default: "PDF" },
    status: { type: String, enum: ["ready", "processing", "failed"], default: "processing" },
    downloadUrl: { type: String, default: "" }
  },
  { timestamps: true }
);

export const Report = mongoose.model("Report", reportSchema);

