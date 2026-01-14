import { Statement } from "../models/Statement.js";
import { Transaction } from "../models/Transaction.js";

/**
 * Compare transactions across multiple statements
 */
export async function compareStatements(statementIds) {
  try {
    // Validate statement IDs
    if (!Array.isArray(statementIds) || statementIds.length < 2) {
      throw new Error("Please provide at least 2 statement IDs to compare");
    }

    // Fetch statements
    const statements = [];
    for (const id of statementIds) {
      const stmt = await Statement.findById(id).lean();
      if (!stmt) {
        throw new Error(`Statement with ID ${id} not found`);
      }

      const transactions = await Transaction.find({ statementId: id })
        .sort({ date: 1 })
        .lean();
      statements.push({ ...stmt, transactions });
    }

    // Sort by date
    statements.sort((a, b) => {
      const dateA = new Date(a.year, a.month - 1);
      const dateB = new Date(b.year, b.month - 1);
      return dateA - dateB;
    });

    // Analyze patterns
    const comparison = {
      statements: statements.map((s) => ({
        id: s._id,
        filename: s.filename,
        month: s.month,
        year: s.year,
        upload_date: s.uploadDate,
        total_incoming: s.totalIncoming,
        total_outgoing: s.totalOutgoing,
        overall_status: s.overallStatus,
        transaction_count: s.transactions.length,
      })),
      month_over_month: calculateMonthOverMonth(statements),
      recurring_transactions: findRecurringTransactions(statements),
      category_breakdown: getCategoryBreakdown(statements),
      anomalies: findComparisonAnomalies(statements),
      all_transactions: getAllTransactionsForComparison(statements),
    };

    return comparison;
  } catch (error) {
    throw new Error(`Comparison failed: ${error.message}`);
  }
}

/**
 * Calculate month-over-month changes
 */
function calculateMonthOverMonth(statements) {
  const changes = [];

  for (let i = 1; i < statements.length; i++) {
    const prev = statements[i - 1];
    const curr = statements[i];

    const incomingChange = curr.totalIncoming - prev.totalIncoming;
    const outgoingChange = curr.totalOutgoing - prev.totalOutgoing;
    const incomingPct =
      prev.totalIncoming > 0 ? (incomingChange / prev.totalIncoming) * 100 : 0;
    const outgoingPct =
      prev.totalOutgoing > 0 ? (outgoingChange / prev.totalOutgoing) * 100 : 0;

    changes.push({
      from: `${prev.month}/${prev.year}`,
      to: `${curr.month}/${curr.year}`,
      incoming_change: incomingChange,
      incoming_change_pct: incomingPct,
      outgoing_change: outgoingChange,
      outgoing_change_pct: outgoingPct,
      transaction_count_change:
        curr.transactions.length - prev.transactions.length,
    });
  }

  return changes;
}

/**
 * Find recurring transactions (same description, similar amount)
 */
function findRecurringTransactions(statements) {
  const transactionMap = new Map();

  // Group transactions by normalized description
  for (const statement of statements) {
    for (const transaction of statement.transactions) {
      const key = normalizeDescription(transaction.description);

      if (!transactionMap.has(key)) {
        transactionMap.set(key, []);
      }

      transactionMap.get(key).push({
        ...transaction,
        statement_month: statement.month,
        statement_year: statement.year,
      });
    }
  }

  // Find recurring patterns (appears in multiple months)
  const recurring = [];

  for (const [description, transactions] of transactionMap) {
    if (transactions.length >= 2) {
      // Check if amounts are similar
      const amounts = transactions.map((t) => t.amount);
      const avgAmount = amounts.reduce((a, b) => a + b, 0) / amounts.length;
      const variance = Math.max(...amounts) - Math.min(...amounts);

      // Consider recurring if variance is less than 20% of average
      if (variance < avgAmount * 0.2) {
        recurring.push({
          description: transactions[0].description,
          occurrences: transactions.length,
          avg_amount: avgAmount,
          type: transactions[0].type,
          months: transactions.map(
            (t) => `${t.statement_month}/${t.statement_year}`
          ),
        });
      }
    }
  }

  return recurring.sort((a, b) => b.occurrences - a.occurrences);
}

/**
 * Get category breakdown across all statements
 */
function getCategoryBreakdown(statements) {
  const categories = new Map();

  for (const statement of statements) {
    for (const transaction of statement.transactions) {
      const category = transaction.category || "Other";

      if (!categories.has(category)) {
        categories.set(category, {
          total: 0,
          count: 0,
          type: transaction.type,
        });
      }

      const cat = categories.get(category);
      cat.total += transaction.amount;
      cat.count += 1;
    }
  }

  return Array.from(categories.entries())
    .map(([category, data]) => ({
      category,
      total: data.total,
      count: data.count,
      avg_per_transaction: data.total / data.count,
      type: data.type,
    }))
    .sort((a, b) => b.total - a.total);
}

/**
 * Find anomalies in comparison
 */
function findComparisonAnomalies(statements) {
  const anomalies = [];

  // Check for unusual spending spikes
  for (let i = 1; i < statements.length; i++) {
    const prev = statements[i - 1];
    const curr = statements[i];

    const outgoingIncrease =
      ((curr.totalOutgoing - prev.totalOutgoing) / prev.totalOutgoing) * 100;

    if (outgoingIncrease > 50) {
      anomalies.push({
        type: "spending_spike",
        severity: "high",
        message: `Spending increased by ${outgoingIncrease.toFixed(1)}% from ${
          prev.month
        }/${prev.year} to ${curr.month}/${curr.year}`,
        from_month: `${prev.month}/${prev.year}`,
        to_month: `${curr.month}/${curr.year}`,
      });
    }

    const incomingDecrease =
      ((prev.totalIncoming - curr.totalIncoming) / prev.totalIncoming) * 100;

    if (incomingDecrease > 30) {
      anomalies.push({
        type: "income_drop",
        severity: "medium",
        message: `Income decreased by ${incomingDecrease.toFixed(1)}% from ${
          prev.month
        }/${prev.year} to ${curr.month}/${curr.year}`,
        from_month: `${prev.month}/${prev.year}`,
        to_month: `${curr.month}/${curr.year}`,
      });
    }
  }

  return anomalies;
}

/**
 * Get all transactions formatted for comparison table
 */
function getAllTransactionsForComparison(statements) {
  const allTransactions = [];

  for (const statement of statements) {
    for (const transaction of statement.transactions) {
      allTransactions.push({
        id: transaction._id,
        statement_id: statement._id,
        date: transaction.date,
        description: transaction.description,
        amount: transaction.amount,
        type: transaction.type,
        category: transaction.category,
        is_suspicious: transaction.isSuspicious ? 1 : 0,
        suspicious_reason: transaction.suspiciousReason,
        statement_month: statement.month,
        statement_year: statement.year,
        statement_label: `${statement.month}/${statement.year}`,
      });
    }
  }

  return allTransactions.sort((a, b) => new Date(a.date) - new Date(b.date));
}

/**
 * Normalize transaction description for matching
 */
function normalizeDescription(description) {
  return description
    .toLowerCase()
    .replace(/\d+/g, "") // Remove numbers
    .replace(/[^\w\s]/g, "") // Remove special characters
    .trim();
}
