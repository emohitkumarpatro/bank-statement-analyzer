import express from "express";
import { compareStatements } from "../services/comparisonService.js";

const router = express.Router();

/**
 * POST /api/compare - Compare multiple statements
 * Body: { statementIds: [1, 2, 3] }
 */
router.post("/", async (req, res) => {
  try {
    const { statementIds } = req.body;

    if (!statementIds || !Array.isArray(statementIds)) {
      return res.status(400).json({
        error: "Please provide an array of statement IDs to compare",
      });
    }

    if (statementIds.length < 2) {
      return res.status(400).json({
        error: "Please provide at least 2 statement IDs to compare",
      });
    }

    // 🔥 THIS WAS THE BUG
    const comparison = await compareStatements(statementIds);

    res.json({
      success: true,
      comparison,
    });
  } catch (error) {
    console.error("❌ Comparison error:", error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
