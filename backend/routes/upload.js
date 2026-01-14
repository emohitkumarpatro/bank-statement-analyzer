import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs/promises";
import {
  extractText,
  parseTransactionsHybrid,
} from "../services/ocrService.js";
import { analyzeTransactions } from "../services/analysisService.js";
import { Statement } from "../models/Statement.js";
import { Transaction } from "../models/Transaction.js";

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = "./uploads";
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error, null);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname)
    );
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = [".pdf", ".png", ".jpg", ".jpeg"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only PDF and image files are allowed."));
    }
  },
});

function assignDatesToTransactions(transactions, year, month) {
  const daysInMonth = new Date(year, month, 0).getDate();

  // Only transactions WITHOUT dates need fallback
  const withoutDate = transactions.filter((t) => !t.date);
  if (withoutDate.length === 0) return transactions;

  const step = Math.max(1, Math.floor(daysInMonth / withoutDate.length));
  let currentDay = 1;

  return transactions.map((t) => {
    // ✅ PRESERVE GPT / OCR DATE
    if (t.date) {
      return {
        ...t,
        date: new Date(t.date),
      };
    }

    // ❌ Only fallback if missing
    const day = Math.min(currentDay, daysInMonth);
    currentDay += step;

    return {
      ...t,
      date: new Date(year, month - 1, day),
    };
  });
}

// -----------------------------
// OCR-SAFE DATE PARSER
// -----------------------------
function parseDate(dateStr) {
  if (!dateStr) return null;

  const parts = dateStr.split(/[\/\-]/).map((p) => p.trim());
  if (parts.length !== 3) return null;

  let [p1, p2, year] = parts.map(Number);
  if (!year || !p1 || !p2) return null;

  let day, month;

  // If first part > 12 → DD/MM/YYYY
  if (p1 > 12) {
    day = p1;
    month = p2;
  } else {
    // Assume MM/DD/YYYY
    month = p1;
    day = p2;
  }

  const date = new Date(year, month - 1, day);

  return isNaN(date.getTime()) ? null : date;
}

// -----------------------------
// STATEMENT PERIOD EXTRACTOR
// -----------------------------
export function extractStatementMonth(text) {
  if (!text) return null;

  const normalized = text
    .replace(/\s+/g, " ")
    .replace(/–|—/g, "-")
    .toLowerCase();

  const regex =
    /(period covered|statement period)[^\d]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4})[^\d]*(to|\-)[^\d]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4})/i;

  const match = normalized.match(regex);

  if (!match) {
    console.warn("⚠️ Statement period not detected");
    return null;
  }

  const endDateStr = match[4];
  const endDate = parseDate(endDateStr);

  if (!endDate) {
    console.warn("⚠️ Failed to parse end date:", endDateStr);
    return null;
  }

  return {
    year: endDate.getFullYear(),
    month: endDate.getMonth() + 1,
  };
}

/**
 * POST /api/upload - Upload and process bank statement
 */
router.post("/", upload.single("statement"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // 1️⃣ OCR
    const extractedText = await extractText(req.file.path);
    if (!extractedText || !extractedText.trim()) {
      throw new Error("No text extracted from document");
    }

    // 2️⃣ PARSE (HYBRID: REGEX → GPT)
    const parsedTransactions = await parseTransactionsHybrid(extractedText);

    if (!Array.isArray(parsedTransactions) || parsedTransactions.length === 0) {
      throw new Error("No transactions parsed from statement");
    }

    // 3️⃣ ANALYZE
    const { transactions: analyzedTransactions, analysis } =
      await analyzeTransactions(parsedTransactions);

    // 4️⃣ DETERMINE STATEMENT PERIOD
    const period = extractStatementMonth(extractedText);
    const now = new Date();

    const year = period?.year ?? now.getFullYear();
    const month = period?.month ?? now.getMonth() + 1;

    // 5️⃣ SAVE STATEMENT
    const statement = await Statement.create({
      filename: req.file.originalname,
      month,
      year,
      totalIncoming: analysis.total_incoming,
      totalOutgoing: analysis.total_outgoing,
      overallStatus: analysis.overall_status,
      analysisSummary: analysis.summary,
      suspiciousCount: analysis.suspicious_count,
    });

    // 6️⃣ ASSIGN REALISTIC DATES
    const datedTransactions = assignDatesToTransactions(
      analyzedTransactions,
      year,
      month
    );

    // 7️⃣ SAVE TRANSACTIONS
    await Transaction.insertMany(
      datedTransactions.map((t) => ({
        statementId: statement._id,
        date: t.date,
        description: t.description,
        amount: t.amount,
        type: t.type,
        category: t.category,
        isSuspicious: t.is_suspicious === 1,
        suspiciousReason: t.suspicious_reason || null,
      }))
    );

    // 8️⃣ CLEANUP
    await fs.unlink(req.file.path).catch(() => {});

    // 9️⃣ RESPONSE
    res.json({
      success: true,
      statement: {
        id: statement._id,
        filename: statement.filename,
        month,
        year,
        transaction_count: datedTransactions.length,
      },
      analysis,
      transactions: datedTransactions,
    });
  } catch (error) {
    if (req.file) {
      await fs.unlink(req.file.path).catch(() => {});
    }

    console.error("❌ Upload failed:", error);

    res.status(500).json({
      success: false,
      error: error.message || "Failed to process bank statement",
    });
  }
});

export default router;
