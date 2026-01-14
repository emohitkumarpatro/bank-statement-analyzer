import mongoose from "mongoose";

const statementSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  uploadDate: { type: Date, default: Date.now },
  month: { type: Number, required: true },
  year: { type: Number, required: true },
  totalIncoming: { type: Number, default: 0 },
  totalOutgoing: { type: Number, default: 0 },
  overallStatus: { type: String },
  analysisSummary: { type: String },
  suspiciousCount: { type: Number, default: 0 },
});

export const Statement = mongoose.model("Statement", statementSchema);
export default Statement;
