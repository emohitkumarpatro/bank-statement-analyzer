import express from "express";
import { Statement } from "../models/Statement.js";
import { Transaction } from "../models/Transaction.js";

const router = express.Router();

/**
 * GET /api/statements - Get all statements
 */
router.get("/", async (req, res) => {
  try {
    const statements = await Statement.find()
      .sort({ year: -1, month: -1 })
      .lean();

    // Convert MongoDB fields to match frontend expectations
    const formattedStatements = statements.map((stmt) => ({
      id: stmt._id,
      filename: stmt.filename,
      upload_date: stmt.uploadDate,
      month: stmt.month,
      year: stmt.year,
      total_incoming: stmt.totalIncoming,
      total_outgoing: stmt.totalOutgoing,
      overall_status: stmt.overallStatus,
      analysis_summary: stmt.analysisSummary,
      suspicious_count: stmt.suspiciousCount,
    }));

    res.json({ statements: formattedStatements });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/statements/:id - Get specific statement
 */
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const statement = await Statement.findById(id).lean();

    if (!statement) {
      return res.status(404).json({ error: "Statement not found" });
    }

    const formattedStatement = {
      id: statement._id,
      filename: statement.filename,
      upload_date: statement.uploadDate,
      month: statement.month,
      year: statement.year,
      total_incoming: statement.totalIncoming,
      total_outgoing: statement.totalOutgoing,
      overall_status: statement.overallStatus,
      analysis_summary: statement.analysisSummary,
      suspicious_count: statement.suspiciousCount,
    };

    res.json({ statement: formattedStatement });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/statements/:id/transactions - Get transactions for a statement
 */
router.get("/:id/transactions", async (req, res) => {
  try {
    const { id } = req.params;

    // Check if statement exists
    const statement = await Statement.findById(id).lean();

    if (!statement) {
      return res.status(404).json({ error: "Statement not found" });
    }

    // Get transactions
    const transactions = await Transaction.find({ statementId: id })
      .sort({ date: -1 })
      .lean();

    const formattedStatement = {
      id: statement._id,
      filename: statement.filename,
      upload_date: statement.uploadDate,
      month: statement.month,
      year: statement.year,
      total_incoming: statement.totalIncoming,
      total_outgoing: statement.totalOutgoing,
      overall_status: statement.overallStatus,
      analysis_summary: statement.analysisSummary,
      suspicious_count: statement.suspiciousCount,
    };

    const formattedTransactions = transactions.map((t) => ({
      id: t._id,
      statement_id: t.statementId,
      date: t.date,
      description: t.description,
      amount: t.amount,
      type: t.type,
      category: t.category,
      is_suspicious: t.isSuspicious ? 1 : 0,
      suspicious_reason: t.suspiciousReason,
    }));

    res.json({
      statement: formattedStatement,
      transactions: formattedTransactions,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * DELETE /api/statements/:id - Delete a statement
 */
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await Statement.findByIdAndDelete(id);

    if (!result) {
      return res.status(404).json({ error: "Statement not found" });
    }

    // Delete associated transactions
    await Transaction.deleteMany({ statementId: id });

    res.json({ success: true, message: "Statement deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
