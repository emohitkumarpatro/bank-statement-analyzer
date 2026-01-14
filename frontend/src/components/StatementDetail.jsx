import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getTransactions } from "../services/api";
import TransactionTable from "./TransactionTable";

function StatementDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const result = await getTransactions(id);
        setData(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

  const getMonthName = (month) => {
    const months = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    return months[month - 1] || month;
  };

  const getStatusBadge = (status) => {
    if (status === "good") return "badge-success";
    if (status === "requires_attention") return "badge-warning";
    return "badge-danger";
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p className="text-muted">Loading statement...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="fade-in">
        <div className="alert alert-error">❌ {error}</div>
        <Link to="/statements" className="btn btn-secondary">
          ← Back to Statements
        </Link>
      </div>
    );
  }

  const { statement, transactions } = data;

  return (
    <div className="fade-in">
      <div className="flex justify-between items-center mb-4">
        <Link to="/statements" className="btn btn-secondary">
          ← Back
        </Link>
        <div className={`badge ${getStatusBadge(statement.overall_status)}`}>
          {statement.overall_status?.toUpperCase()}
        </div>
      </div>

      <div className="card mb-4">
        <div className="mb-4">
          <h1 style={{ margin: 0 }}>
            {getMonthName(statement.month)} {statement.year}
          </h1>
          <p style={{ margin: 0, fontSize: "0.875rem" }}>
            Source: {statement.filename}
          </p>
        </div>

        <div className="grid grid-3" style={{ gap: "1.5rem" }}>
          <div
            style={{
              padding: "1.5rem",
              backgroundColor: "var(--bg-main)",
              borderRadius: "var(--radius-lg)",
              border: "1px solid var(--border-light)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                color: "var(--text-muted)",
                fontSize: "0.75rem",
                fontWeight: "600",
                textTransform: "uppercase",
                marginBottom: "0.5rem",
              }}
            >
              Total Volume
            </div>
            <div style={{ fontSize: "2rem", fontWeight: "800" }}>
              {transactions.length}
            </div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
              Transactions
            </div>
          </div>

          <div
            style={{
              padding: "1.5rem",
              backgroundColor: "var(--success-light)",
              borderRadius: "var(--radius-lg)",
              border: "1px solid rgba(16, 185, 129, 0.2)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                color: "var(--success)",
                fontSize: "0.75rem",
                fontWeight: "600",
                textTransform: "uppercase",
                marginBottom: "0.5rem",
              }}
            >
              Total Incoming
            </div>
            <div
              className="text-success"
              style={{ fontSize: "2rem", fontWeight: "800" }}
            >
              ₹
              {statement.total_incoming?.toLocaleString(undefined, {
                minimumFractionDigits: 2,
              })}
            </div>
            <div style={{ fontSize: "0.75rem", color: "var(--success)" }}>
              Confirmed Deposits
            </div>
          </div>

          <div
            style={{
              padding: "1.5rem",
              backgroundColor: "var(--danger-light)",
              borderRadius: "var(--radius-lg)",
              border: "1px solid rgba(239, 68, 68, 0.2)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                color: "var(--danger)",
                fontSize: "0.75rem",
                fontWeight: "600",
                textTransform: "uppercase",
                marginBottom: "0.5rem",
              }}
            >
              Total Outgoing
            </div>
            <div
              className="text-danger"
              style={{ fontSize: "2rem", fontWeight: "800" }}
            >
              ₹
              {statement.total_outgoing?.toLocaleString(undefined, {
                minimumFractionDigits: 2,
              })}
            </div>
            <div style={{ fontSize: "0.75rem", color: "var(--danger)" }}>
              Confirmed Debits
            </div>
          </div>
        </div>

        <div
          className="mt-4"
          style={{
            padding: "1rem",
            backgroundColor: "var(--bg-main)",
            borderRadius: "var(--radius-md)",
            display: "flex",
            justifyContent: "center",
            gap: "1rem",
            alignItems: "baseline",
          }}
        >
          <span style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>
            Net Cash Flow:
          </span>
          <span
            className={
              statement.total_incoming - statement.total_outgoing >= 0
                ? "text-success"
                : "text-danger"
            }
            style={{ fontSize: "1.5rem", fontWeight: "800" }}
          >
            ₹
            {(
              statement.total_incoming - statement.total_outgoing
            ).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </span>
        </div>

        {statement.analysis_summary && (
          <div className="mt-4">
            <h3
              style={{
                fontSize: "1rem",
                borderBottom: "1px solid var(--border-light)",
                paddingBottom: "0.5rem",
              }}
            >
              AI Insights Summary
            </h3>
            <p
              style={{
                padding: "1rem",
                backgroundColor: "var(--primary-subtle)",
                borderRadius: "var(--radius-md)",
                borderLeft: "4px solid var(--primary)",
                color: "var(--secondary)",
                marginTop: "1rem",
              }}
            >
              {statement.analysis_summary}
            </p>
          </div>
        )}

        {statement.suspicious_count > 0 && (
          <div className="alert alert-warning mt-4">
            <strong>
              ⚠️ {statement.suspicious_count} Flagged Transactions.
            </strong>{" "}
            Internal systems recommend manual review for the items highlighted
            below.
          </div>
        )}
      </div>

      {/* Transactions Table */}
      <div className="card mt-4">
        <h2>Transaction History</h2>
        <TransactionTable transactions={transactions} />
      </div>
    </div>
  );
}

export default StatementDetail;
