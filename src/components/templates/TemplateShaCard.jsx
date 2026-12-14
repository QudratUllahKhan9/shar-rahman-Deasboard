import React from 'react';
import bg from '../../assets/bg-card-blank.jpg';

// PIXEL-FAITHFUL replica of the official SHA BLS Provider card
// (page 3 of SHA-TI.pdf). The card artwork is the original flattened image
// with the baked-in "BLS Provider" title erased, so the course name now comes
// from the form (courseBlue) and can be changed any time — the blue design
// itself never changes.
const fmtDate = (d) => {
  if (!d) return '';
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

// Shrink long free-text titles so they always stay inside the card.
export const fitSize = (text, maxCqw, widthCqw = 72, k = 0.56) => {
  const n = String(text || '').length || 1;
  return Math.min(maxCqw, widthCqw / (n * k));
};

export default function TemplateShaCard({ data, qr }) {
  const rows = [
    ['Registration ID:', data.registrationId],
    ['Issued:', fmtDate(data.validFrom)],
    ['Expired:', fmtDate(data.expiryDate)],
    ['eCertificateID:', data.eCertificateID],
    ['Training Center:', data.trainingCenter],
  ];
  const title = String(data.courseName || 'SHA BLS Provider');

  return (
    <div className="cert-sha-card">
      <img className="sha-bg" src={bg} alt="" />

      <div
        className="sha-card-title"
        style={{ fontSize: `${fitSize(title, 6.4).toFixed(2)}cqw`, color: '#1d70b8' }}
      >
        {title}
      </div>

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
