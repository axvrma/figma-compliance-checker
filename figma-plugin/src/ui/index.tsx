import { h, render, Fragment } from 'preact';
import { useState, useEffect } from 'preact/hooks';

interface Violation {
  nodeId: string;
  nodeName: string;
  nodePath: string;
  rule: string;
  category: string;
  severity: 'error' | 'warning' | 'info';
  message: string;
  expected: string;
  actual: string;
  suggestion?: string;
}

interface ScanResult {
  fileId: string;
  fileName: string;
  timestamp: string;
  guidelinesUsed: string;
  summary: {
    totalElements: number;
    violations: number;
    warnings: number;
    infos: number;
    passed: number;
    score: number;
  };
  violations: Violation[];
}

interface GuidelineOption {
  id: string;
  name: string;
  description?: string;
}

type FilterCategory = 'all' | 'spacing' | 'typography' | 'color' | 'cornerRadius' | 'touchTarget';
type FilterSeverity = 'all' | 'error' | 'warning' | 'info';

const styles = `
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }
  
  body {
    font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 12px;
    color: #333;
    background: #fff;
  }
  
  .container {
    padding: 16px;
    min-height: 100vh;
  }
  
  .header {
    margin-bottom: 16px;
  }
  
  .title {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 4px;
  }
  
  .subtitle {
    color: #666;
    font-size: 11px;
  }
  
  .controls {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-bottom: 16px;
  }
  
  .select-group {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  
  .select-group label {
    font-size: 11px;
    font-weight: 500;
    color: #666;
  }
  
  select {
    width: 100%;
    padding: 8px 12px;
    border: 1px solid #ddd;
    border-radius: 6px;
    font-size: 12px;
    background: #fff;
    cursor: pointer;
  }
  
  select:focus {
    outline: none;
    border-color: #6750A4;
  }
  
  .button-group {
    display: flex;
    gap: 8px;
  }
  
  button {
    flex: 1;
    padding: 10px 16px;
    border: none;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
  }
  
  .btn-primary {
    background: #6750A4;
    color: white;
  }
  
  .btn-primary:hover {
    background: #5a4494;
  }
  
  .btn-primary:disabled {
    background: #ccc;
    cursor: not-allowed;
  }
  
  .btn-secondary {
    background: #f0f0f0;
    color: #333;
  }
  
  .btn-secondary:hover {
    background: #e0e0e0;
  }
  
  .score-card {
    background: linear-gradient(135deg, #6750A4 0%, #9c8fd0 100%);
    color: white;
    padding: 20px;
    border-radius: 12px;
    margin-bottom: 16px;
    text-align: center;
  }
  
  .score-value {
    font-size: 48px;
    font-weight: 700;
    line-height: 1;
  }
  
  .score-label {
    font-size: 12px;
    opacity: 0.9;
    margin-top: 4px;
  }
  
  .stats {
    display: flex;
    justify-content: space-around;
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid rgba(255,255,255,0.2);
  }
  
  .stat {
    text-align: center;
  }
  
  .stat-value {
    font-size: 20px;
    font-weight: 600;
  }
  
  .stat-label {
    font-size: 10px;
    opacity: 0.8;
  }
  
  .filters {
    display: flex;
    gap: 8px;
    margin-bottom: 12px;
  }
  
  .filters select {
    flex: 1;
    padding: 6px 10px;
    font-size: 11px;
  }
  
  .violations-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  
  .violation-card {
    background: #f9f9f9;
    border-radius: 8px;
    padding: 12px;
    border-left: 3px solid;
    cursor: pointer;
    transition: all 0.2s;
  }
  
  .violation-card:hover {
    background: #f0f0f0;
  }
  
  .violation-card.error {
    border-left-color: #B3261E;
  }
  
  .violation-card.warning {
    border-left-color: #FF9500;
  }
  
  .violation-card.info {
    border-left-color: #007AFF;
  }
  
  .violation-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 6px;
  }
  
  .violation-node {
    font-weight: 600;
    font-size: 12px;
    word-break: break-word;
  }
  
  .violation-badge {
    font-size: 9px;
    padding: 2px 6px;
    border-radius: 4px;
    font-weight: 500;
    text-transform: uppercase;
    flex-shrink: 0;
    margin-left: 8px;
  }
  
  .badge-error {
    background: #FDECEA;
    color: #B3261E;
  }
  
  .badge-warning {
    background: #FFF4E5;
    color: #B86E00;
  }
  
  .badge-info {
    background: #E5F3FF;
    color: #0066CC;
  }
  
  .violation-message {
    color: #555;
    font-size: 11px;
    margin-bottom: 8px;
  }
  
  .violation-details {
    display: flex;
    gap: 16px;
    font-size: 10px;
  }
  
  .detail {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  
  .detail-label {
    color: #999;
    font-weight: 500;
  }
  
  .detail-value {
    color: #333;
  }
  
  .violation-suggestion {
    margin-top: 8px;
    padding: 8px;
    background: #E8DEF8;
    border-radius: 4px;
    font-size: 10px;
    color: #4F378B;
  }
  
  .empty-state {
    text-align: center;
    padding: 40px 20px;
    color: #999;
  }
  
  .empty-icon {
    font-size: 48px;
    margin-bottom: 12px;
  }
  
  .empty-title {
    font-size: 14px;
    font-weight: 500;
    color: #666;
    margin-bottom: 4px;
  }
  
  .loading {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 40px;
    color: #666;
  }
  
  .spinner {
    width: 32px;
    height: 32px;
    border: 3px solid #f0f0f0;
    border-top-color: #6750A4;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 12px;
  }
  
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  
  .section-title {
    font-size: 13px;
    font-weight: 600;
    margin-bottom: 8px;
    color: #333;
  }
`;

function App() {
  const [guidelines, setGuidelines] = useState<GuidelineOption[]>([]);
  const [selectedGuideline, setSelectedGuideline] = useState<string>('material-design-3');
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [filterCategory, setFilterCategory] = useState<FilterCategory>('all');
  const [filterSeverity, setFilterSeverity] = useState<FilterSeverity>('all');

  useEffect(() => {
    window.onmessage = (event) => {
      const msg = event.data.pluginMessage;
      if (!msg) return;

      switch (msg.type) {
        case 'guidelines-list':
          setGuidelines(msg.guidelines);
          break;
        case 'scan-result':
          setScanResult(msg.result);
          setIsScanning(false);
          break;
        case 'scan-error':
          alert(msg.error);
          setIsScanning(false);
          break;
      }
    };

    parent.postMessage({ pluginMessage: { type: 'get-guidelines' } }, '*');
  }, []);

  const handleScan = (scanType: 'selection' | 'page') => {
    setIsScanning(true);
    setScanResult(null);
    parent.postMessage({
      pluginMessage: {
        type: 'scan',
        guidelineId: selectedGuideline,
        scanType,
      },
    }, '*');
  };

  const handleExport = () => {
    if (!scanResult) return;
    parent.postMessage({
      pluginMessage: {
        type: 'export-report',
        result: scanResult,
      },
    }, '*');
  };

  const handleSelectNode = (nodeId: string) => {
    parent.postMessage({
      pluginMessage: {
        type: 'select-node',
        nodeId,
      },
    }, '*');
  };

  const filteredViolations = scanResult?.violations.filter(v => {
    if (filterCategory !== 'all' && v.category !== filterCategory) return false;
    if (filterSeverity !== 'all' && v.severity !== filterSeverity) return false;
    return true;
  }) ?? [];

  return (
    <>
      <style>{styles}</style>
      <div className="container">
        <div className="header">
          <h1 className="title">Design Compliance Checker</h1>
          <p className="subtitle">Verify your designs against design guidelines</p>
        </div>

        <div className="controls">
          <div className="select-group">
            <label>Design Guidelines</label>
            <select
              value={selectedGuideline}
              onChange={(e) => setSelectedGuideline((e.target as HTMLSelectElement).value)}
            >
              {guidelines.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>

          <div className="button-group">
            <button
              className="btn-primary"
              onClick={() => handleScan('selection')}
              disabled={isScanning}
            >
              Scan Selection
            </button>
            <button
              className="btn-secondary"
              onClick={() => handleScan('page')}
              disabled={isScanning}
            >
              Scan Page
            </button>
          </div>
        </div>

        {isScanning && (
          <div className="loading">
            <div className="spinner" />
            <span>Scanning design...</span>
          </div>
        )}

        {scanResult && !isScanning && (
          <>
            <div className="score-card">
              <div className="score-value">{scanResult.summary.score}%</div>
              <div className="score-label">Compliance Score</div>
              <div className="stats">
                <div className="stat">
                  <div className="stat-value">{scanResult.summary.totalElements}</div>
                  <div className="stat-label">Elements</div>
                </div>
                <div className="stat">
                  <div className="stat-value">{scanResult.summary.violations}</div>
                  <div className="stat-label">Errors</div>
                </div>
                <div className="stat">
                  <div className="stat-value">{scanResult.summary.warnings}</div>
                  <div className="stat-label">Warnings</div>
                </div>
                <div className="stat">
                  <div className="stat-value">{scanResult.summary.passed}</div>
                  <div className="stat-label">Passed</div>
                </div>
              </div>
            </div>

            <div className="button-group" style={{ marginBottom: '16px' }}>
              <button className="btn-secondary" onClick={handleExport}>
                Export Report
              </button>
            </div>

            <div className="section-title">
              Issues ({filteredViolations.length})
            </div>

            <div className="filters">
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory((e.target as HTMLSelectElement).value as FilterCategory)}
              >
                <option value="all">All Categories</option>
                <option value="spacing">Spacing</option>
                <option value="typography">Typography</option>
                <option value="color">Color</option>
                <option value="cornerRadius">Corner Radius</option>
                <option value="touchTarget">Touch Target</option>
              </select>
              <select
                value={filterSeverity}
                onChange={(e) => setFilterSeverity((e.target as HTMLSelectElement).value as FilterSeverity)}
              >
                <option value="all">All Severities</option>
                <option value="error">Errors</option>
                <option value="warning">Warnings</option>
                <option value="info">Info</option>
              </select>
            </div>

            {filteredViolations.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">✓</div>
                <div className="empty-title">All Clear!</div>
                <p>No issues found matching your filters</p>
              </div>
            ) : (
              <div className="violations-list">
                {filteredViolations.map((violation, index) => (
                  <div
                    key={`${violation.nodeId}-${index}`}
                    className={`violation-card ${violation.severity}`}
                    onClick={() => handleSelectNode(violation.nodeId)}
                  >
                    <div className="violation-header">
                      <span className="violation-node">{violation.nodeName}</span>
                      <span className={`violation-badge badge-${violation.severity}`}>
                        {violation.severity}
                      </span>
                    </div>
                    <div className="violation-message">{violation.message}</div>
                    <div className="violation-details">
                      <div className="detail">
                        <span className="detail-label">Expected</span>
                        <span className="detail-value">{violation.expected}</span>
                      </div>
                      <div className="detail">
                        <span className="detail-label">Actual</span>
                        <span className="detail-value">{violation.actual}</span>
                      </div>
                    </div>
                    {violation.suggestion && (
                      <div className="violation-suggestion">
                        💡 {violation.suggestion}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {!scanResult && !isScanning && (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <div className="empty-title">Ready to Scan</div>
            <p>Select elements or scan the entire page to check compliance</p>
          </div>
        )}
      </div>
    </>
  );
}

render(<App />, document.getElementById('root')!);
