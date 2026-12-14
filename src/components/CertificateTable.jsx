import React, { useState } from 'react';
import { TEMPLATE_META } from '../components/LivePreview.jsx';
import { exportZaheerBundlePdf, otherCourseOf, verifyUrl } from '../pdfExport.jsx';

export default function CertificateTable({ certs, onEdit, onDelete }) {
  const [busyId, setBusyId] = useState(null);
  const fmt = (d) => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  const downloadPdf = async (c) => {
    setBusyId(c._id);
    try {
      // Use the record's design; if the backend dropped it, fall back to the
      // design selected at generation time (cached locally by App.jsx).
      let cached = {};
      try { cached = JSON.parse(localStorage.getItem('certTemplates') || '{}'); } catch {}
      const tpl = c.template || cached[c.eCertificateID] || 'sha_original';
      // 4-page Zaheer-style bundle: this course cert + other course cert +
      // BLS card + HSFA card. Registration ID / dates / name come from the
      // record; layout, artwork and fonts are the fixed SHA-TI design.
      await exportZaheerBundlePdf(c, [
        [TEMPLATE_META.sha_original.component, { courseName: c.courseName }],
        [TEMPLATE_META.sha_original.component, { courseName: otherCourseOf(c.courseName) }],
        [TEMPLATE_META.sha_card.component, {}],
        [TEMPLATE_META.sha_card_hsfa.component, {}],
      ]);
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
                  <a href={verifyUrl(c.eCertificateID)} target="_blank" rel="noreferrer" title={verifyUrl(c.eCertificateID)}>🔗 QR</a>
                  {' '}
                  <button className="btn tiny link" onClick={() => downloadQr(c)} title="Download QR PNG (1024px)">⬇</button>
                </td>
                <td>
                  <button
                    className="btn tiny link"
                    onClick={() => downloadPdf(c)}
                    disabled={busyId === c._id}
                    title={`Download certificate_${c.eCertificateID}.pdf (saved design, Full HD)`}
                  >
                    {busyId === c._id ? '⏳ …' : '📄 PDF'}
                  </button>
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
