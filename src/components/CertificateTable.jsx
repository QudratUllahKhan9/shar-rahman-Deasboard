import React from 'react';
import api from '../api.js';

export default function CertificateTable({ certs, onEdit, onDelete }) {
  const fmt = (d) => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <div className="card table-card">
      <h2>📋 Saved Certificates</h2>
      {certs.length === 0 ? (
        <p className="hint">No records yet. Fill the form and click Generate.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Holder</th><th>Course</th><th>Center</th>
              <th>Valid From</th><th>Expiry</th><th>Status</th>
              <th>eCert ID</th><th>QR</th><th>PDF</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {certs.map((c) => (
              <tr key={c._id}>
                <td>{c.holderName}</td>
                <td>{c.courseName}</td>
                <td>{c.trainingCenter}</td>
                <td>{fmt(c.validFrom)}</td>
                <td>{fmt(c.expiryDate)}</td>
                <td><span className={`pill ${c.status.toLowerCase()}`}>{c.status}</span></td>
                <td className="mono">{c.eCertificateID}</td>
                <td>
                  {c.qrUrl
                    ? <a href={c.qrUrl} target="_blank" rel="noreferrer">🔗 QR</a>
                    : '—'}
                </td>
                <td>
                  {c.pdfUrl
                    ? <a href={c.pdfUrl} target="_blank" rel="noreferrer">📄 PDF</a>
                    : '—'}
                </td>
                <td>
                  <button className="btn tiny" onClick={() => onEdit(c)}>Edit</button>{' '}
                  <button className="btn tiny danger" onClick={() => onDelete(c._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
