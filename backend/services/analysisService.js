import OpenAI from "openai";

let openai = null;

// -----------------------------
// OPENAI CLIENT
// -----------------------------
function getOpenAIClient() {
  if (openai) return openai;

  const apiKey = process.env.OPENAI_API_KEY;
  if (apiKey && apiKey !== "your_openai_api_key_here") {
    try {
      openai = new OpenAI({ apiKey });
      console.log("✅ OpenAI API initialized");
      return openai;
    } catch (error) {
      console.warn("⚠️ OpenAI init failed:", error.message);
    }
  }
  return null;
}

// -----------------------------
// MAIN ANALYSIS
// -----------------------------
export async function analyzeTransactions(transactions) {
  try {
    // ✅ CLONE INPUT (NO MUTATION)
    const tx = transactions.map((t) => ({ ...t }));

    const stats = calculateStatistics(tx);
    const client = getOpenAIClient();

    // -----------------------------
    // FALLBACK (NO GPT)
    // -----------------------------
    if (!client) {
      return fallbackAnalysis(tx);
    }

    // -----------------------------
    // PREPARE SUMMARY
    // -----------------------------
    const transactionSummary = tx
      .map(
        (t, idx) =>
          `${idx + 1}. ${t.date ?? "N/A"} | ${t.description} | ${
            t.type === "debit" ? "-" : "+"
          }$${t.amount.toFixed(2)}`
      )
      .join("\n");

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `
You are a financial fraud analyst.

Return ONLY valid JSON.
Only include transactions that are truly suspicious.
If none are suspicious, return an empty array.

Schema:
{
  "suspicious_transactions": [
    { "index": number, "reason": string }
  ],
  "overall_status": "good" | "requires_attention" | "high_risk",
  "summary": string,
  "recommendations": string[]
}
          `.trim(),
        },
        {
          role: "user",
          content: transactionSummary,
        },
      ],
    });

    const analysis = JSON.parse(completion.choices[0].message.content);

    // -----------------------------
    // APPLY FLAGS (STRICT VALIDATION)
    // -----------------------------
    const suspiciousMap = new Map();

    if (Array.isArray(analysis.suspicious_transactions)) {
      for (const s of analysis.suspicious_transactions) {
        if (
          Number.isInteger(s.index) &&
          s.index > 0 &&
          s.index <= tx.length &&
          typeof s.reason === "string" &&
          s.reason.trim()
        ) {
          suspiciousMap.set(s.index - 1, s.reason);
        }
      }
    }

    const analyzedTransactions = tx.map((t, idx) => ({
      ...t,
      is_suspicious: suspiciousMap.has(idx) ? 1 : 0,
      suspicious_reason: suspiciousMap.get(idx) || null,
    }));

    const suspiciousCount = analyzedTransactions.filter(
      (t) => t.is_suspicious === 1
    ).length;

    return {
      transactions: analyzedTransactions,
      analysis: {
        overall_status:
          suspiciousCount === 0
            ? "good"
            : analysis.overall_status || "requires_attention",
        summary:
          analysis.summary ||
          (suspiciousCount === 0
            ? "No suspicious activity detected."
            : `${suspiciousCount} suspicious transactions detected.`),
        recommendations: analysis.recommendations || [],
        suspicious_count: suspiciousCount,
        total_incoming: stats.totalIncoming,
        total_outgoing: stats.totalOutgoing,
        net_change: stats.netChange,
        transaction_count: tx.length,
      },
    };
  } catch (error) {
    console.error("LLM analysis failed:", error.message);
    return fallbackAnalysis(transactions.map((t) => ({ ...t })));
  }
}

// -----------------------------
// STATISTICS
// -----------------------------
function calculateStatistics(transactions) {
  let totalIncoming = 0;
  let totalOutgoing = 0;

  for (const t of transactions) {
    if (t.type === "credit") totalIncoming += t.amount;
    else totalOutgoing += t.amount;
  }

  return {
    totalIncoming,
    totalOutgoing,
    netChange: totalIncoming - totalOutgoing,
  };
}

// -----------------------------
// FALLBACK ANALYSIS (SAFE)
// -----------------------------
function fallbackAnalysis(transactions) {
  const tx = transactions.map((t) => ({ ...t }));
  const stats = calculateStatistics(tx);

  const flagged = new Set();

  for (const t of tx) {
    if (t.amount > 10000) {
      flagged.add(t);
      t.is_suspicious = 1;
      t.suspicious_reason = "Unusually large transaction";
    }
  }

  const suspiciousCount = flagged.size;

  return {
    transactions: tx,
    analysis: {
      overall_status: suspiciousCount ? "requires_attention" : "good",
      summary:
        suspiciousCount === 0
          ? "No suspicious activity detected."
          : `${suspiciousCount} potential anomalies detected.`,
      recommendations: suspiciousCount
        ? ["Review flagged transactions"]
        : ["No action required"],
      suspicious_count: suspiciousCount,
      total_incoming: stats.totalIncoming,
      total_outgoing: stats.totalOutgoing,
      net_change: stats.netChange,
      transaction_count: tx.length,
    },
  };
}
