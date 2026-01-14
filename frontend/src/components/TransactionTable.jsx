import { useState } from "react";

function TransactionTable({ transactions }) {
  const [filter, setFilter] = useState("all");
  const [sortBy, setSortBy] = useState("date");
  const [sortOrder, setSortOrder] = useState("desc");

  if (!transactions || transactions.length === 0) {
    return (
      <div className="text-center text-muted" style={{ padding: "2rem" }}>
        No transactions found
      </div>
    );
  }

  // Filter transactions
  let filteredTransactions = transactions.filter((t) => {
    if (filter === "all") return true;
    if (filter === "suspicious") return t.is_suspicious === 1;
    if (filter === "credit") return t.type === "credit";
    if (filter === "debit") return t.type === "debit";
    return true;
  });

  // Sort transactions
  filteredTransactions.sort((a, b) => {
    let comparison = 0;

    if (sortBy === "date") {
      comparison = new Date(a.date) - new Date(b.date);
    } else if (sortBy === "amount") {
      comparison = a.amount - b.amount;
    } else if (sortBy === "description") {
      comparison = a.description.localeCompare(b.description);
    }

    return sortOrder === "asc" ? comparison : -comparison;
  });

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("desc");
    }
  };

  return (
    <div>
      {/* Filters */}
      <div className="flex gap-2 mb-4" style={{ flexWrap: "wrap" }}>
        <button
          className={`btn ${
            filter === "all" ? "btn-primary" : "btn-secondary"
          }`}
          onClick={() => setFilter("all")}
        >
          All Activities
        </button>
        <button
          className={`btn ${
            filter === "credit" ? "btn-primary" : "btn-secondary"
          }`}
          onClick={() => setFilter("credit")}
        >
          Deposits
        </button>
        <button
          className={`btn ${
            filter === "debit" ? "btn-primary" : "btn-secondary"
          }`}
          onClick={() => setFilter("debit")}
        >
          Withdrawals
        </button>
        <button
          className={`btn ${
            filter === "suspicious" ? "btn-primary" : "btn-secondary"
          }`}
          onClick={() => setFilter("suspicious")}
        >
          🚩 Flagged
        </button>
      </div>

      {/* Table Card */}
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr style={{ backgroundColor: "var(--bg-main)" }}>
                <th
                  onClick={() => handleSort("date")}
                  style={{ cursor: "pointer", padding: "1rem" }}
                >
                  Date {sortBy === "date" && (sortOrder === "asc" ? "↑" : "↓")}
                </th>
                <th
                  onClick={() => handleSort("description")}
                  style={{ cursor: "pointer", padding: "1rem" }}
                >
                  Description{" "}
                  {sortBy === "description" &&
                    (sortOrder === "asc" ? "↑" : "↓")}
                </th>
                <th style={{ padding: "1rem" }}>Category</th>
                <th
                  onClick={() => handleSort("amount")}
                  style={{
                    cursor: "pointer",
                    textAlign: "right",
                    padding: "1rem",
                  }}
                >
                  Amount{" "}
                  {sortBy === "amount" && (sortOrder === "asc" ? "↑" : "↓")}
                </th>
                <th style={{ padding: "1rem" }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map((transaction, idx) => (
                <tr
                  key={transaction.id || idx}
                  style={{
                    backgroundColor:
                      transaction.is_suspicious === 1
                        ? "var(--warning-light)"
                        : "transparent",
                    borderBottom: "1px solid var(--border-light)",
                  }}
                >
                  <td
                    style={{
                      whiteSpace: "nowrap",
                      padding: "1rem",
                      fontSize: "0.875rem",
                    }}
                  >
                    {new Date(transaction.date).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </td>
                  <td style={{ padding: "1rem" }}>
                    <div
                      style={{ fontWeight: "600", color: "var(--secondary)" }}
                    >
                      {transaction.description}
                    </div>
                    {transaction.is_suspicious === 1 &&
                      transaction.suspicious_reason && (
                        <div
                          style={{
                            fontSize: "0.75rem",
                            color: "var(--warning)",
                            marginTop: "0.25rem",
                          }}
                        >
                          Reason: {transaction.suspicious_reason}
                        </div>
                      )}
                  </td>
                  <td style={{ padding: "1rem" }}>
                    <span
                      style={{
                        padding: "0.25rem 0.625rem",
                        backgroundColor: "var(--primary-subtle)",
                        color: "var(--primary)",
                        borderRadius: "12px",
                        fontSize: "0.7rem",
                        fontWeight: "700",
                        textTransform: "uppercase",
                      }}
                    >
                      {transaction.category || "Other"}
                    </span>
                  </td>
                  <td
                    className={
                      transaction.type === "credit"
                        ? "text-success"
                        : "text-danger"
                    }
                    style={{
                      textAlign: "right",
                      fontWeight: "800",
                      whiteSpace: "nowrap",
                      padding: "1rem",
                    }}
                  >
                    {transaction.type === "credit" ? "+" : "-"}₹
                    {transaction.amount.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                    })}
                  </td>
                  <td style={{ padding: "1rem" }}>
                    {transaction.is_suspicious === 1 ? (
                      <span className="badge badge-warning">FLAGGED</span>
                    ) : (
                      <span
                        className="badge badge-success"
                        style={{
                          backgroundColor: "var(--success-light)",
                          color: "var(--success)",
                          border: "none",
                        }}
                      >
                        VERIFIED
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredTransactions.length === 0 && (
          <div
            className="text-center text-muted"
            style={{ padding: "4rem 2rem" }}
          >
            <div style={{ fontSize: "2rem", marginBottom: "1rem" }}>🔍</div>
            No transactions match the selected filter.
          </div>
        )}
      </div>
    </div>
  );
}

export default TransactionTable;
