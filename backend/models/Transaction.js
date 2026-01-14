import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({
  statementId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Statement",
    required: true,
  },
  date: { type: String, required: true },
  description: { type: String, required: true },
  amount: { type: Number, required: true },
  type: { type: String, enum: ["credit", "debit"], required: true },
  category: { type: String },
  isSuspicious: { type: Boolean, default: false },
  suspiciousReason: { type: String },
});

export const Transaction = mongoose.model("Transaction", transactionSchema);
export default Transaction;
