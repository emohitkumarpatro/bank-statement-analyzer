import { useState } from 'react';
import { uploadStatement } from '../services/api';

function Upload({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (selectedFile) => {
    setFile(selectedFile);
    setError(null);
    setResult(null);
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file');
      return;
    }

    setUploading(true);
    setError(null);
    setResult(null);

    try {
      const data = await uploadStatement(file);
      setResult(data);
      setFile(null);
      
      if (onUploadSuccess) {
        onUploadSuccess();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fade-in">
      <div className="mb-4">
        <h1>Upload Statement</h1>
        <p>Drop your bank statement here for instant AI analysis and anomaly detection.</p>
      </div>

      <div className="grid grid-2" style={{ gap: '2rem', alignItems: 'start' }}>
        {/* Upload Card */}
        <div className="card">
          <div 
            className={`upload-area ${dragActive ? 'drag-active' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            style={{
              border: `2px dashed ${dragActive ? 'var(--primary)' : 'var(--border-light)'}`,
              borderRadius: 'var(--radius-lg)',
              padding: '4rem 2rem',
              textAlign: 'center',
              backgroundColor: dragActive ? 'var(--primary-subtle)' : 'transparent',
              transition: 'all 0.2s ease'
            }}
          >
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📂</div>
            <h3>Drag & Drop Files</h3>
            <p className="text-muted">PDF or JPEG/PNG supported (Max 10MB)</p>
            
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={(e) => e.target.files[0] && handleFileChange(e.target.files[0])}
              style={{ display: 'none' }}
              id="fileInput"
            />
            <label htmlFor="fileInput" className="btn btn-secondary mt-2">
              Browse Files
            </label>
            
            {file && (
              <div className="mt-3" style={{
                padding: '1rem',
                backgroundColor: 'var(--bg-main)',
                borderRadius: 'var(--radius-md)',
                display: 'inline-block',
                border: '1px solid var(--border-light)'
              }}>
                <div style={{ fontWeight: '600' }}>{file.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </div>
              </div>
            )}
          </div>

          <button
            className="btn btn-primary mt-3"
            onClick={handleUpload}
            disabled={!file || uploading}
            style={{ width: '100%' }}
          >
            {uploading ? 'Processing...' : 'Start AI Analysis'}
          </button>

          {error && (
            <div className="alert alert-error mt-3">
              {error}
            </div>
          )}
        </div>

        {/* Info Card */}
        <div className="card">
          <h3>Process Overview</h3>
          <div className="mt-3" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ 
                width: '32px', height: '32px', minWidth: '32px',
                borderRadius: '8px', backgroundColor: 'var(--primary-subtle)',
                color: 'var(--primary)', display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontWeight: 'bold'
              }}>1</div>
              <div>
                <div style={{ fontWeight: '600' }}>Secure Upload</div>
                <p style={{ fontSize: '0.875rem', margin: 0 }}>Your documents are processed with bank-level encryption.</p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ 
                width: '32px', height: '32px', minWidth: '32px',
                borderRadius: '8px', backgroundColor: 'var(--primary-subtle)',
                color: 'var(--primary)', display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontWeight: 'bold'
              }}>2</div>
              <div>
                <div style={{ fontWeight: '600' }}>OCR Extraction</div>
                <p style={{ fontSize: '0.875rem', margin: 0 }}>Deep learning models extract every single transaction accurately.</p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <div style={{ 
                width: '32px', height: '32px', minWidth: '32px',
                borderRadius: '8px', backgroundColor: 'var(--primary-subtle)',
                color: 'var(--primary)', display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontWeight: 'bold'
              }}>3</div>
              <div>
                <div style={{ fontWeight: '600' }}>AI Audit</div>
                <p style={{ fontSize: '0.875rem', margin: 0 }}>Advanced LLMs flag suspicious patterns and categorize spending.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Results Section */}
      {uploading && (
        <div className="card mt-4 fade-in">
          <div className="loading-container">
            <div className="spinner"></div>
            <p className="text-muted">Processing your bank statement...</p>
            <small className="text-muted">This may take 30-60 seconds</small>
          </div>
        </div>
      )}

      {result && (
        <div className="card mt-4 fade-in">
          <h2>✅ Analysis Complete!</h2>
          
          <div className="grid grid-3 mt-3">
            <div style={{
              padding: '1.5rem',
              background: 'var(--bg-tertiary)',
              borderRadius: 'var(--radius-md)',
              textAlign: 'center'
            }}>
              <div className="text-muted" style={{ fontSize: '0.875rem' }}>Transactions Found</div>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', marginTop: '0.5rem' }}>
                {result.statement.transaction_count}
              </div>
            </div>

            <div style={{
              padding: '1.5rem',
              background: 'var(--bg-tertiary)',
              borderRadius: 'var(--radius-md)',
              textAlign: 'center'
            }}>
              <div className="text-muted" style={{ fontSize: '0.875rem' }}>Total Incoming</div>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', marginTop: '0.5rem' }} className="text-success">
                ₹{result.analysis.total_incoming.toFixed(2)}
              </div>
            </div>

            <div style={{
              padding: '1.5rem',
              background: 'var(--bg-tertiary)',
              borderRadius: 'var(--radius-md)',
              textAlign: 'center'
            }}>
              <div className="text-muted" style={{ fontSize: '0.875rem' }}>Total Outgoing</div>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', marginTop: '0.5rem' }} className="text-danger">
                ₹{result.analysis.total_outgoing.toFixed(2)}
              </div>
            </div>
          </div>

          <div className="mt-3">
            <h4>Overall Status</h4>
            <span className={`badge ${
              result.analysis.overall_status === 'good' ? 'badge-success' : 
              result.analysis.overall_status === 'requires_attention' ? 'badge-warning' : 
              'badge-danger'
            }`}>
              {result.analysis.overall_status.toUpperCase()}
            </span>
          </div>

          {result.analysis.suspicious_count > 0 && (
            <div className="alert alert-warning mt-3">
              ⚠️ {result.analysis.suspicious_count} suspicious transaction(s) detected
            </div>
          )}

          <div className="mt-3">
            <h4>Analysis Summary</h4>
            <p>{result.analysis.summary}</p>
          </div>

          {result.analysis.recommendations && result.analysis.recommendations.length > 0 && (
            <div className="mt-3">
              <h4>Recommendations</h4>
              <ul>
                {result.analysis.recommendations.map((rec, idx) => (
                  <li key={idx}>{rec}</li>
                ))}
              </ul>
            </div>
          )}

          <a href={`/statements/${result.statement.id}`} className="btn btn-primary mt-3">
            View Full Details
          </a>
        </div>
      )}
    </div>
  );
}

export default Upload;
