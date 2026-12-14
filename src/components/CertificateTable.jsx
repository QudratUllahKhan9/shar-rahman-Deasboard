import React, { useState } from 'react';
import { exportZaheerBundlePdf, verifyUrl } from '../pdfExport.jsx';
import { resolvePageCourses } from '../coursePages.js';

export default function CertificateTable({ certs, onEdit, onDelete }) {
  const [busyId, setBusyId] = useState(null);
  const fmt = (d) => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  const downloadPdf = async (c) => {
    setBusyId(c._id);
    try {
      await exportZaheerBundlePdf(c);
    } finally {
      setBusyId(null);
    }
  };

  const downloadQr = async (c) => {
    const QRCode = (await import('qrcode')).default;
    const canvas = await QRCode.toCanvas(verifyUrl(c.eCertificateID), {
      width: 1024, margin: 2, errorCorrectionLevel: 'M',
    });
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `qrcode_${c.eCertificateID}.png`;
    a.click();
  };

  return (
    <div className="card table-card">
      <h2>📋 Saved Certificates</h2>
      {certs.length === 0 ? (
        <p className="hint">No records yet. Fill the form and click Generate.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Holder</th><th>Page 1 (red)</th><th>Page 2 (red)</th>
              <th>Page 3 (blue)</th><th>Page 4 (yellow)</th><th>Reg ID</th>
              <th>Valid From</th><th>Expiry</th><th>Status</th>
              <th>eCert ID</th><th>QR</th><th>PDF</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {certs.map((c) => {
              const cr = resolvePageCourses(c);
              return (
                <tr key={c._id}>
                  <td>{c.holderName}</td>
                  <td>{cr.red1}</td>
                  <td>{cr.red2}</td>
                  <td>{cr.blue}</td>
                  <td>{cr.yellow}</td>
                  <td className="mono">{c.registrationId || '—'}</td>
                  <td>{fmt(c.validFrom)}</td>
                  <td>{fmt(c.expiryDate)}</td>
                  <td><span className={`pill ${c.status.toLowerCase()}`}>{c.status}</span></td>
                  <td className="mono">{c.eCertificateID}</td>
                  <td>
                    <a href={verifyUrl(c.eCertificateID)} target="_blank" rel="noreferrer">🔗</a>{' '}
                    <button className="btn tiny link" onClick={() => downloadQr(c)}>⬇</button>
                  </td>
                  <td>
                    <button
                      className="btn tiny link"
                      onClick={() => downloadPdf(c)}
                      disabled={busyId === c._id}
                    >
                      {busyId === c._id ? '⏳ …' : '📄 PDF'}
                    </button>
                  </td>
                  <td>
                    <button className="btn tiny" onClick={() => onEdit(c)}>Edit</button>{' '}
                    <button className="btn tiny danger" onClick={() => onDelete(c._id)}>Delete</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
