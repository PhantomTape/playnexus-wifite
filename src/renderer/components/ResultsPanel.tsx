import React from 'react';
import './ResultsPanel.css';

interface ResultsPanelProps {
  result: any;
}

export const ResultsPanel: React.FC<ResultsPanelProps> = ({ result }) => {
  if (!result) {
    return (
      <div className="results-panel glass-panel">
        <h2 className="panel-title">Audit Results</h2>
        <div className="empty-state">
          <div className="empty-icon">📡</div>
          <h3>No Results Yet</h3>
          <p>Start an audit to see discovered networks here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="results-panel glass-panel">
      <h2 className="panel-title">Audit Results</h2>
      <div className="results-summary">
        <div className="summary-item">
          <strong>Status:</strong> <span className={`status-${result.status}`}>{result.status}</span>
        </div>
        {result.duration && (
          <div className="summary-item">
            <strong>Duration:</strong> {result.duration} seconds
          </div>
        )}
        {result.networks && (
          <div className="summary-item">
            <strong>Networks Found:</strong> {result.networks.length}
          </div>
        )}
        {result.cracked && (
          <div className="summary-item">
            <strong>Cracked:</strong> {result.cracked.length}
          </div>
        )}
      </div>

      <div className="results-content">
        {result.networks && result.networks.length > 0 ? (
          <div className="networks-section">
            <h3 style={{ color: '#00ffff', marginBottom: '15px' }}>Discovered Networks</h3>
            <div className="networks-list">
              {result.networks.map((network: any, index: number) => (
                <div key={index} className="network-card glass-card">
                  <div className="network-header">
                    <div className="network-essid">{network.essid}</div>
                    <div className={`network-encryption ${network.encryption.toLowerCase()}`}>
                      {network.encryption}
                    </div>
                  </div>
                  <div className="network-details">
                    <div className="detail-row">
                      <span className="detail-label">BSSID:</span>
                      <span className="detail-value">{network.bssid}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Channel:</span>
                      <span className="detail-value">{network.channel}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Power:</span>
                      <span className="detail-value">{network.power} dBm</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Clients:</span>
                      <span className="detail-value">{network.clients}</span>
                    </div>
                    {network.handshake && (
                      <div className="detail-row">
                        <span className="detail-label handshake">✓ Handshake Captured</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {result.cracked && result.cracked.length > 0 ? (
          <div className="cracked-section" style={{ marginTop: '30px' }}>
            <h3 style={{ color: '#00ff00', marginBottom: '15px' }}>Cracked Networks</h3>
            <div className="cracked-list">
              {result.cracked.map((crack: any, index: number) => (
                <div key={index} className="cracked-card glass-card" style={{ border: '2px solid #00ff00' }}>
                  <div className="cracked-header">
                    <div className="cracked-essid">{crack.essid}</div>
                    <div className="cracked-method">{crack.method}</div>
                  </div>
                  <div className="cracked-details">
                    <div className="detail-row">
                      <span className="detail-label">BSSID:</span>
                      <span className="detail-value">{crack.bssid}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Password:</span>
                      <span className="detail-value password-value" style={{ color: '#00ff00', fontWeight: 'bold' }}>{crack.password}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Time:</span>
                      <span className="detail-value">{new Date(crack.timestamp).toLocaleTimeString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
