import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Upload from './components/Upload';
import StatementList from './components/StatementList';
import StatementDetail from './components/StatementDetail';
import Compare from './components/Compare';
import { getStatements } from './services/api';
import './App.css';

function App() {
  const [statements, setStatements] = useState([]);
  const [showCompare, setShowCompare] = useState(false);

  const loadStatements = async () => {
    try {
      const data = await getStatements();
      setStatements(data.statements || []);
    } catch (error) {
      console.error('Failed to load statements:', error);
    }
  };

  useEffect(() => {
    loadStatements();
  }, []);

  return (
    <Router>
      <div className="app-container">
        {/* Sidebar Navigation */}
        <aside className="sidebar">
          <div className="sidebar-brand">
            <span style={{ fontSize: '1.5rem' }}>🏦</span>
            <span>BankAnalyzer</span>
          </div>
          
          <nav className="nav-menu">
            <Link to="/" className="nav-item">
              <span>📤</span> Upload
            </Link>
            <Link to="/statements" className="nav-item">
              <span>📋</span> Statements
            </Link>
            {statements.length >= 2 && (
              <Link to="/compare" className="nav-item">
                <span>📊</span> Comparison
              </Link>
            )}
          </nav>

          <div style={{ marginTop: 'auto', padding: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)', fontSize: '0.875rem', color: '#64748b' }}>
            v1.0.0
          </div>
        </aside>

        {/* Main Content */}
        <main className="main-content">
          <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ margin: 0 }}>Dashboard</h2>
              <p style={{ margin: 0, fontSize: '0.875rem' }}>Welcome back, track your expenses efficiently.</p>
            </div>
            {statements.length > 0 && (
              <div className="badge badge-info" style={{ padding: '0.5rem 1rem' }}>
                {statements.length} Statements Analyzed
              </div>
            )}
          </header>

          <Routes>
            <Route path="/" element={<Upload onUploadSuccess={loadStatements} />} />
            <Route path="/statements" element={<StatementList statements={statements} onUpdate={loadStatements} />} />
            <Route path="/statements/:id" element={<StatementDetail />} />
            <Route path="/compare" element={<Compare statements={statements} />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
