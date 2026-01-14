import { Link } from 'react-router-dom';
import { deleteStatement } from '../services/api';

function StatementList({ statements, onUpdate }) {
  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this statement?')) {
      return;
    }

    try {
      await deleteStatement(id);
      onUpdate();
    } catch (error) {
      alert('Failed to delete statement: ' + error.message);
    }
  };

  const getStatusBadge = (status) => {
    if (status === 'good') return 'badge-success';
    if (status === 'requires_attention') return 'badge-warning';
    return 'badge-danger';
  };

  const getMonthName = (month) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[month - 1] || month;
  };

  if (statements.length === 0) {
    return (
      <div className="fade-in">
        <h1>Your Statements</h1>
        <div className="card text-center" style={{ padding: '4rem 2rem' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📭</div>
          <h2>No Statements Yet</h2>
          <p className="text-muted">Upload your first bank statement to get started</p>
          <Link to="/" className="btn btn-primary mt-3">
            Upload Statement
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="flex justify-between items-center mb-4">
        <h1>Your Statements</h1>
        <Link to="/" className="btn btn-primary">
          + New Audit
        </Link>
      </div>

      <div className="grid grid-2">
        {statements.map((statement) => (
          <div key={statement.id} className="card">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 style={{ marginBottom: '0.25rem' }}>
                  {getMonthName(statement.month)} {statement.year}
                </h3>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{statement.filename}</div>
              </div>
              <span className={`badge ${getStatusBadge(statement.overall_status)}`}>
                {statement.overall_status?.toUpperCase() || 'ANALYZED'}
              </span>
            </div>

            <div className="grid grid-2" style={{ gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{
                padding: '0.75rem',
                backgroundColor: 'var(--bg-main)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-light)'
              }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>Incoming</div>
                <div className="text-success" style={{ fontSize: '1.125rem', fontWeight: 'bold' }}>
                  +₹{statement.total_incoming?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'}
                </div>
              </div>
              <div style={{
                padding: '0.75rem',
                backgroundColor: 'var(--bg-main)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-light)'
              }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>Outgoing</div>
                <div className="text-danger" style={{ fontSize: '1.125rem', fontWeight: 'bold' }}>
                  -₹{statement.total_outgoing?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'}
                </div>
              </div>
            </div>

            {statement.suspicious_count > 0 && (
              <div className="alert alert-warning" style={{ padding: '0.5rem 0.75rem', marginBottom: '1rem', fontSize: '0.875rem' }}>
                ⚠️ {statement.suspicious_count} flagged transactions
              </div>
            )}

            <div className="flex gap-2" style={{ marginTop: 'auto' }}>
              <Link 
                to={`/statements/${statement.id}`} 
                className="btn btn-primary"
                style={{ flex: 1 }}
              >
                View Insight
              </Link>
              <button
                onClick={() => handleDelete(statement.id)}
                className="btn btn-secondary"
                style={{ padding: '0.5rem' }}
              >
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default StatementList;
