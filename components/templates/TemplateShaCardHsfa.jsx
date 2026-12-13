import React from 'react';
import bg from '../../assets/bg-card-hsfa.jpg';

// PIXEL-FAITHFUL replica of the official SHA Heartsaver First Aid card
// (page 4 of SHA-TI.pdf). Same dynamic-field layout as the BLS card —
// exact extracted coordinates: name y=338 (35pt), rows x=136/336 y=396
// (20pt, 24pt step), QR at (800,394) 150x150 pts.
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

export default function TemplateShaCardHsfa({ data, qr }) {
  const rows = [
    ['Registration ID:', data.registrationId],
    ['Issued:', fmtDate(data.validFrom)],
    ['Expired:', fmtDate(data.expiryDate)],
    ['eCertificateID:', data.eCertificateID],
    ['Training Center:', data.trainingCenter],
  ];

  return (
    <div className="cert-sha-card">
      <img className="sha-bg" src={bg} alt="" />

      <div className="sha-card-name">{data.holderName}</div>

      <div className="sha-card-rows">
        {rows.map(([label, value]) => (
          <div key={label}>
            <span className="lbl">{label}</span>
            <span>{value || ''}</span>
          </div>
        ))}
      </div>

      {qr && <img className="sha-card-qr" src={qr} alt="verification QR" />}
    </div>
  );
}
