import React, { useState } from 'react';
import { exportZaheerBundlePdf, verifyUrl } from '../pdfExport.jsx';
import { resolvePageCourses, resolveIds, cleanBase } from '../coursePages.js';

// Ek person = ek plain eCertificate ID (123). QR usi number par jaata hai,
// page number batata hai kaunsa document/kaunsa course.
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

  const downloadQr = async (id, page) => {
    const QRCode = (await import('qrcode')).default;
    const canvas = await QRCode.toCanvas(verifyUrl(id, page), {
      width: 1024, margin: 2, errorCorrectionLevel: 'M',
    });
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `qrcode_${cleanBase(id)}${page ? `_${page}` : ''}.png`;
    a.click();
  };

  const IdCell = ({ id }) => (
    id ? (
      <td className="mono">
        <a href={verifyUrl(id, 'red1')} target="_blank" rel="noreferrer">{cleanBase(id)}</a>{' '}
        <button className="btn tiny link" onClick={() => downloadQr(id, 'red1')}>⬇</button>
      </td>
    ) : <td className="mono">—</td>
  );

  return (
    <div className="card table-card">
      <h2>📋 Saved Certificates</h2>
      {certs.length === 0 ? (
        <p className="hint">No records yet. Fill the form and click Generate.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>eCertificate ID</th>
              <th>Holder</th><th>Page 1 (red)</th><th>Page 2 (red)</th>
              <th>Page 3 (blue)</th><th>Page 4 (yellow)</th><th>Reg ID</th>
              <th>Valid From</th><th>Expiry</th><th>Status</th>
              <th>PDF</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {certs.map((c) => {
              const cr = resolvePageCourses(c);
              const ids = resolveIds(c);
              return (
                <tr key={c._id}>
                  <IdCell id={ids.base} />
                  <td>{c.holderName}</td>
                  <td>{cr.red1}</td>
                  <td>{cr.red2}</td>
                  <td>{cr.blue}</td>
                  <td>{cr.yellow}</td>
                  <td className="mono">{c.registrationId || '—'}</td>
                  <td>{fmt(c.validFrom)}</td>
                  <td>{fmt(c.expiryDate)}</td>
                  <td><span className={`pill ${String(c.status).toLowerCase()}`}>{c.status}</span></td>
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
