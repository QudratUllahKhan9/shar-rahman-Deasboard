import React from 'react';
import bg from '../../assets/bg-cert.jpg';

// PIXEL-FAITHFUL replica of the official SHA certificate (page 1 of SHA-TI.pdf).
// Background art (logos, title, signatures, seal, labels, underlines) is the
// exact flattened artwork extracted from the original PDF; only the 5 dynamic
// fields + QR are rendered live, at the original PDF coordinates.
const fmtDate = (d) => {
  if (!d) return '';
  // Date-only strings (YYYY-MM-DD) must NOT go through new Date() — the UTC
  // parse shifted the day by one (Nov 04 -> Nov 03). Format them directly.
  if (/^\d{4}-\d{2}-\d{2}/.test(d)) {
    const [y, m, day] = String(d).slice(0, 10).split('-').map(Number);
    const mo = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1];
    if (mo) return `${mo} ${String(day).padStart(2, '0')} ${y}`;
  }
  const dt = new Date(d);
  if (isNaN(dt)) return d;
  return dt
    .toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric', timeZone: 'UTC' })
    .replace(',', '');
};

export default function TemplateShaOriginal({ data, qr }) {
  const tc = (data.trainingCenter || '').trim();

  return (
    <div className="cert-sha">
      <img className="sha-bg" src={bg} alt="" />

      {/* dynamic text layer — original fonts: Times-Bold / ArialMT */}
      <div className="sha-name">{data.holderName}</div>
      <div className="sha-course">{data.courseName}</div>

      {data.eCertificateID && (
        <div className="sha-ecert">eCertificateID :{data.eCertificateID}</div>
      )}

      <div className="sha-date sha-date-issue">{fmtDate(data.validFrom)}</div>
      <div className="sha-date sha-date-expiry">{fmtDate(data.expiryDate)}</div>

      <div className="sha-tc">
        TRAINING CENTER:
        <br />
        {tc}
      </div>

      {qr && <img className="sha-qr" src={qr} alt="verification QR" />}
    </div>
  );
}
