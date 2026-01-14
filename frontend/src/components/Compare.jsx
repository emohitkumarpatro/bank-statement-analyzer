import { useState } from 'react';
import { compareStatements } from '../services/api';

function Compare({ statements }) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const toggleStatement = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) 
        ? prev.filter(i => i !== id)
        : [...prev, id]
    );
  };

  const handleCompare = async () => {
    if (selectedIds.length < 2) {
      setError('Please select at least 2 statements to compare');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await compareStatements(selectedIds);
      setComparison(result.comparison);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getMonthName = (month) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[month - 1] || month;
  };

  if (statements.length < 2) {
    return (
      <div className="fade-in">
        <h1>Compare Statements</h1>
        <div className="card text-center" style={{ padding: '4rem 2rem' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📊</div>
          <h2>Not Enough Statements</h2>
          <p className="text-muted">You need at least 2 statements to compare</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <h1>Compare Statements</h1>
      <p className="text-muted mb-4">Select multiple statements to compare transactions and identify patterns</p>

      {/* Statement Selection */}
      <div className="card mb-4">
        <h3>Select Statements ({selectedIds.length} selected)</h3>
        <div className="grid grid-3 mt-3">
          {statements.map((statement) => (
            <div
              key={statement.id}
              onClick={() => toggleStatement(statement.id)}
              style={{
                padding: '1rem',
                background: selectedIds.includes(statement.id) 
                  ? 'var(--gradient-primary)' 
                  : 'var(--bg-tertiary)',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                transition: 'all 0.3s',
                border: selectedIds.includes(statement.id) 
                  ? '2px solid var(--primary-light)' 
                  : '2px solid transparent'
              }}
            >
              <div className="flex justify-between items-center">
                <div>
                  <strong>{getMonthName(statement.month)} {statement.year}</strong>
                  <div style={{ fontSize: '0.75rem', marginTop: '0.25rem' }} className="text-muted">
                    {statement.filename}
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={selectedIds.includes(statement.id)}
                  onChange={() => {}}
                  style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                />
              </div>
            </div>
          ))}
        </div>

        <button
          className="btn btn-primary mt-3"
          onClick={handleCompare}
          disabled={selectedIds.length < 2 || loading}
          style={{ width: '100%', justifyContent: 'center' }}
        >
          {loading ? '🔄 Comparing...' : `📊 Compare ${selectedIds.length} Statements`}
        </button>

        {error && (
          <div className="alert alert-error mt-3">
            ❌ {error}
          </div>
        )}
      </div>

      {/* Comparison Results */}
      {loading && (
        <div className="card">
          <div className="loading-container">
            <div className="spinner"></div>
            <p className="text-muted">Analyzing statements...</p>
          </div>
        </div>
      )}

      {comparison && !loading && (
        <div className="fade-in">
          {/* Overview Cards */}
          <div className="card mb-4">
            <h2>📈 Overview</h2>
            <div className="grid grid-3 mt-3">
              {comparison.statements.map((stmt) => (
                <div 
                  key={stmt.id}
                  style={{
                    padding: '1.5rem',
                    background: 'var(--bg-tertiary)',
                    borderRadius: 'var(--radius-lg)'
                  }}
                >
                  <h4 style={{ marginBottom: '1rem' }}>
                    {getMonthName(stmt.month)} {stmt.year}
                  </h4>
                  <div className="flex flex-column gap-2">
                    <div>
                      <small className="text-muted">Transactions</small>
                      <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
                        {stmt.transaction_count}
                      </div>
                    </div>
                    <div>
                      <small className="text-muted">Incoming</small>
                      <div className="text-success" style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>
                        ₹{stmt.total_incoming?.toFixed(2)}
                      </div>
                    </div>
                    <div>
                      <small className="text-muted">Outgoing</small>
                      <div className="text-danger" style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>
                        ₹{stmt.total_outgoing?.toFixed(2)}
                      </div>
                    </div>
                    <div>
                      <small className="text-muted">Status</small>
                      <div>
                        <span className={`badge ${
                          stmt.overall_status === 'good' ? 'badge-success' :
                          stmt.overall_status === 'requires_attention' ? 'badge-warning' :
                          'badge-danger'
                        }`}>
                          {stmt.overall_status}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Month-over-Month Changes */}
          {comparison.month_over_month && comparison.month_over_month.length > 0 && (
            <div className="card mb-4">
              <h2>📊 Month-over-Month Changes</h2>
              <div className="table-container mt-3">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Period</th>
                      <th>Incoming Change</th>
                      <th>Outgoing Change</th>
                      <th>Transaction Count Change</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparison.month_over_month.map((change, idx) => (
                      <tr key={idx}>
                        <td><strong>{change.from} → {change.to}</strong></td>
                        <td>
                          <div className={change.incoming_change >= 0 ? 'text-success' : 'text-danger'}>
                            {change.incoming_change >= 0 ? '+' : ''}₹{change.incoming_change.toFixed(2)}
                            <small className="text-muted" style={{ marginLeft: '0.5rem' }}>
                              ({change.incoming_change_pct >= 0 ? '+' : ''}{change.incoming_change_pct.toFixed(1)}%)
                            </small>
                          </div>
                        </td>
                        <td>
                          <div className={change.outgoing_change <= 0 ? 'text-success' : 'text-danger'}>
                            {change.outgoing_change >= 0 ? '+' : ''}₹{change.outgoing_change.toFixed(2)}
                            <small className="text-muted" style={{ marginLeft: '0.5rem' }}>
                              ({change.outgoing_change_pct >= 0 ? '+' : ''}{change.outgoing_change_pct.toFixed(1)}%)
                            </small>
                          </div>
                        </td>
                        <td>
                          {change.transaction_count_change >= 0 ? '+' : ''}{change.transaction_count_change}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Anomalies */}
          {comparison.anomalies && comparison.anomalies.length > 0 && (
            <div className="card mb-4">
              <h2>⚠️ Detected Anomalies</h2>
              <div className="flex flex-column gap-2 mt-3">
                {comparison.anomalies.map((anomaly, idx) => (
                  <div 
                    key={idx}
                    className={`alert ${
                      anomaly.severity === 'high' ? 'alert-error' :
                      anomaly.severity === 'medium' ? 'alert-warning' :
                      'alert-warning'
                    }`}
                  >
                    <strong>{anomaly.type.replace('_', ' ').toUpperCase()}</strong>: {anomaly.message}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recurring Transactions */}
          {comparison.recurring_transactions && comparison.recurring_transactions.length > 0 && (
            <div className="card mb-4">
              <h2>🔄 Recurring Transactions</h2>
              <p className="text-muted">Transactions that appear in multiple months</p>
              <div className="table-container mt-3">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Description</th>
                      <th>Type</th>
                      <th>Avg Amount</th>
                      <th>Occurrences</th>
                      <th>Months</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparison.recurring_transactions.slice(0, 15).map((transaction, idx) => (
                      <tr key={idx}>
                        <td>{transaction.description}</td>
                        <td>
                          <span className={`badge ${transaction.type === 'credit' ? 'badge-success' : 'badge-info'}`}>
                            {transaction.type}
                          </span>
                        </td>
                        <td className={transaction.type === 'credit' ? 'text-success' : 'text-danger'}>
                          ₹{transaction.avg_amount.toFixed(2)}
                        </td>
                        <td><strong>{transaction.occurrences}</strong></td>
                        <td>
                          <small className="text-muted">
                            {transaction.months.join(', ')}
                          </small>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Category Breakdown */}
          {comparison.category_breakdown && comparison.category_breakdown.length > 0 && (
            <div className="card mb-4">
              <h2>📂 Category Breakdown</h2>
              <div className="table-container mt-3">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Type</th>
                      <th>Total</th>
                      <th>Count</th>
                      <th>Avg per Transaction</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparison.category_breakdown.map((category, idx) => (
                      <tr key={idx}>
                        <td><strong>{category.category}</strong></td>
                        <td>
                          <span className={`badge ${category.type === 'credit' ? 'badge-success' : 'badge-info'}`}>
                            {category.type}
                          </span>
                        </td>
                        <td className={category.type === 'credit' ? 'text-success' : 'text-danger'}>
                          ₹{category.total.toFixed(2)}
                        </td>
                        <td>{category.count}</td>
                        <td>₹{category.avg_per_transaction.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* All Transactions */}
          {comparison.all_transactions && comparison.all_transactions.length > 0 && (
            <div className="card">
              <h2>📋 All Transactions ({comparison.all_transactions.length})</h2>
              <div className="table-container mt-3" style={{ maxHeight: '600px', overflow: 'auto' }}>
                <table className="table">
                  <thead style={{ position: 'sticky', top: 0, background: 'var(--bg-tertiary)', zIndex: 1 }}>
                    <tr>
                      <th>Date</th>
                      <th>Month</th>
                      <th>Description</th>
                      <th>Category</th>
                      <th>Amount</th>
                      <th>Type</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparison.all_transactions.map((transaction, idx) => (
                      <tr 
                        key={idx}
                        style={{
                          background: transaction.is_suspicious === 1 ? 'rgba(245, 158, 11, 0.05)' : 'transparent'
                        }}
                      >
                        <td style={{ whiteSpace: 'nowrap' }}>
                          {new Date(transaction.date).toLocaleDateString()}
                        </td>
                        <td>
                          <span style={{
                            padding: '0.25rem 0.5rem',
                            background: 'var(--gradient-primary)',
                            borderRadius: 'var(--radius-sm)',
                            fontSize: '0.75rem',
                            fontWeight: 'bold'
                          }}>
                            {transaction.statement_label}
                          </span>
                        </td>
                        <td>{transaction.description}</td>
                        <td>
                          <span style={{
                            padding: '0.25rem 0.5rem',
                            background: 'var(--bg-tertiary)',
                            borderRadius: 'var(--radius-sm)',
                            fontSize: '0.75rem'
                          }}>
                            {transaction.category || 'Other'}
                          </span>
                        </td>
                        <td className={transaction.type === 'credit' ? 'text-success' : 'text-danger'} style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                          {transaction.type === 'credit' ? '+' : '-'}₹{transaction.amount.toFixed(2)}
                        </td>
                        <td>
                          <span className={`badge ${transaction.type === 'credit' ? 'badge-success' : 'badge-info'}`}>
                            {transaction.type}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Compare;
