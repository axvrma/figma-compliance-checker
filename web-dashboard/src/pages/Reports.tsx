import { useState, useRef } from 'react';
import { ScanResult, Violation } from '../types';

type FilterCategory = 'all' | 'spacing' | 'typography' | 'color' | 'cornerRadius' | 'touchTarget';
type FilterSeverity = 'all' | 'error' | 'warning' | 'info';

function Reports() {
  const [report, setReport] = useState<ScanResult | null>(null);
  const [filterCategory, setFilterCategory] = useState<FilterCategory>('all');
  const [filterSeverity, setFilterSeverity] = useState<FilterSeverity>('all');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        setReport(json);
      } catch {
        alert('Invalid JSON file');
      }
    };
    reader.readAsText(file);
  };

  const handleExportPDF = () => {
    if (!report) return;
    
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const html = generatePrintableHTML(report, filteredViolations);
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.print();
  };

  const handleExportHTML = () => {
    if (!report) return;
    
    const html = generatePrintableHTML(report, filteredViolations);
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `compliance-report-${report.fileName}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredViolations = report?.violations.filter((v) => {
    if (filterCategory !== 'all' && v.category !== filterCategory) return false;
    if (filterSeverity !== 'all' && v.severity !== filterSeverity) return false;
    return true;
  }) ?? [];

  const severityColors = {
    error: 'bg-red-100 text-red-800 border-red-200',
    warning: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    info: 'bg-blue-100 text-blue-800 border-blue-200',
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Compliance Reports</h1>
          <p className="text-gray-600 mt-1">
            View and analyze compliance reports from the Figma plugin
          </p>
        </div>
        <div className="flex gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
          >
            Import Report
          </button>
        </div>
      </div>

      {!report ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <div className="text-5xl mb-4">📊</div>
          <h3 className="text-lg font-medium text-gray-900">No Report Loaded</h3>
          <p className="text-gray-600 mt-2 max-w-md mx-auto">
            Import a compliance report JSON file exported from the Figma plugin to view detailed analysis
          </p>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="mt-6 px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
          >
            Import Report
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-primary-500 to-primary-400 rounded-xl p-6 text-white">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-xl font-semibold">{report.fileName}</h2>
                <p className="text-primary-100 mt-1">
                  Scanned with {report.guidelinesUsed} on{' '}
                  {new Date(report.timestamp).toLocaleDateString()}
                </p>
              </div>
              <div className="text-right">
                <div className="text-5xl font-bold">{report.summary.score}%</div>
                <div className="text-primary-100">Compliance Score</div>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4 mt-6">
              <div className="bg-white/10 rounded-lg p-4 text-center">
                <div className="text-2xl font-semibold">{report.summary.totalElements}</div>
                <div className="text-sm text-primary-100">Elements</div>
              </div>
              <div className="bg-white/10 rounded-lg p-4 text-center">
                <div className="text-2xl font-semibold">{report.summary.violations}</div>
                <div className="text-sm text-primary-100">Errors</div>
              </div>
              <div className="bg-white/10 rounded-lg p-4 text-center">
                <div className="text-2xl font-semibold">{report.summary.warnings}</div>
                <div className="text-sm text-primary-100">Warnings</div>
              </div>
              <div className="bg-white/10 rounded-lg p-4 text-center">
                <div className="text-2xl font-semibold">{report.summary.passed}</div>
                <div className="text-sm text-primary-100">Passed</div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center">
              <div className="flex gap-4">
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value as FilterCategory)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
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
                  onChange={(e) => setFilterSeverity(e.target.value as FilterSeverity)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="all">All Severities</option>
                  <option value="error">Errors</option>
                  <option value="warning">Warnings</option>
                  <option value="info">Info</option>
                </select>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleExportHTML}
                  className="px-3 py-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg"
                >
                  Export HTML
                </button>
                <button
                  onClick={handleExportPDF}
                  className="px-3 py-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg"
                >
                  Print / PDF
                </button>
              </div>
            </div>

            <div className="p-4">
              <div className="text-sm text-gray-500 mb-4">
                Showing {filteredViolations.length} of {report.violations.length} issues
              </div>

              {filteredViolations.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No issues match your filters
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredViolations.map((violation, index) => (
                    <ViolationCard key={index} violation={violation} severityColors={severityColors} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ViolationCard({
  violation,
  severityColors,
}: {
  violation: Violation;
  severityColors: Record<string, string>;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className={`border rounded-lg p-4 cursor-pointer transition-colors ${
        expanded ? 'bg-gray-50' : 'hover:bg-gray-50'
      }`}
      onClick={() => setExpanded(!expanded)}
    >
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-medium text-gray-900">{violation.nodeName}</span>
            <span
              className={`px-2 py-0.5 text-xs font-medium rounded ${severityColors[violation.severity]}`}
            >
              {violation.severity}
            </span>
            <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded">
              {violation.category}
            </span>
          </div>
          <p className="text-sm text-gray-600 mt-1">{violation.message}</p>
        </div>
        <span className="text-gray-400">{expanded ? '▲' : '▼'}</span>
      </div>

      {expanded && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="text-xs text-gray-500 mb-3">{violation.nodePath}</div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs font-medium text-gray-500 mb-1">Expected</div>
              <div className="text-sm text-gray-900 bg-green-50 px-3 py-2 rounded">
                {violation.expected}
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-gray-500 mb-1">Actual</div>
              <div className="text-sm text-gray-900 bg-red-50 px-3 py-2 rounded">
                {violation.actual}
              </div>
            </div>
          </div>
          {violation.suggestion && (
            <div className="mt-3 p-3 bg-primary-50 rounded-lg">
              <div className="text-xs font-medium text-primary-700 mb-1">Suggestion</div>
              <div className="text-sm text-primary-900">{violation.suggestion}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function generatePrintableHTML(report: ScanResult, violations: Violation[]): string {
  const severityEmoji = {
    error: '🔴',
    warning: '🟡',
    info: '🔵',
  };

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Compliance Report - ${report.fileName}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      max-width: 800px;
      margin: 0 auto;
      padding: 40px 20px;
      color: #333;
    }
    h1 { font-size: 24px; margin-bottom: 8px; }
    .meta { color: #666; margin-bottom: 32px; }
    .score-card {
      background: linear-gradient(135deg, #6750A4, #9c8fd0);
      color: white;
      padding: 24px;
      border-radius: 12px;
      margin-bottom: 32px;
    }
    .score { font-size: 48px; font-weight: bold; }
    .stats { display: flex; gap: 24px; margin-top: 16px; }
    .stat { text-align: center; }
    .stat-value { font-size: 20px; font-weight: 600; }
    .stat-label { font-size: 12px; opacity: 0.8; }
    .violation {
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 16px;
      margin-bottom: 12px;
    }
    .violation-header { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
    .violation-name { font-weight: 600; }
    .badge {
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 4px;
    }
    .badge-error { background: #FEE2E2; color: #991B1B; }
    .badge-warning { background: #FEF3C7; color: #92400E; }
    .badge-info { background: #DBEAFE; color: #1E40AF; }
    .violation-message { color: #555; font-size: 14px; }
    .violation-details { display: flex; gap: 24px; margin-top: 12px; font-size: 13px; }
    .detail-label { color: #888; font-size: 11px; }
    @media print {
      body { padding: 0; }
      .violation { break-inside: avoid; }
    }
  </style>
</head>
<body>
  <h1>${report.fileName}</h1>
  <p class="meta">
    Scanned with ${report.guidelinesUsed} on ${new Date(report.timestamp).toLocaleString()}
  </p>
  
  <div class="score-card">
    <div class="score">${report.summary.score}%</div>
    <div>Compliance Score</div>
    <div class="stats">
      <div class="stat">
        <div class="stat-value">${report.summary.totalElements}</div>
        <div class="stat-label">Elements</div>
      </div>
      <div class="stat">
        <div class="stat-value">${report.summary.violations}</div>
        <div class="stat-label">Errors</div>
      </div>
      <div class="stat">
        <div class="stat-value">${report.summary.warnings}</div>
        <div class="stat-label">Warnings</div>
      </div>
      <div class="stat">
        <div class="stat-value">${report.summary.passed}</div>
        <div class="stat-label">Passed</div>
      </div>
    </div>
  </div>
  
  <h2>Issues (${violations.length})</h2>
  
  ${violations.map((v) => `
    <div class="violation">
      <div class="violation-header">
        <span>${severityEmoji[v.severity]}</span>
        <span class="violation-name">${v.nodeName}</span>
        <span class="badge badge-${v.severity}">${v.severity}</span>
        <span class="badge" style="background: #F3F4F6; color: #374151;">${v.category}</span>
      </div>
      <div class="violation-message">${v.message}</div>
      <div class="violation-details">
        <div>
          <div class="detail-label">Expected</div>
          <div>${v.expected}</div>
        </div>
        <div>
          <div class="detail-label">Actual</div>
          <div>${v.actual}</div>
        </div>
      </div>
      ${v.suggestion ? `<div style="margin-top: 8px; padding: 8px; background: #F3E8FF; border-radius: 4px; font-size: 13px;">💡 ${v.suggestion}</div>` : ''}
    </div>
  `).join('')}
</body>
</html>
  `;
}

export default Reports;
