import React from 'react';
import bg from '../../assets/bg-card-hsfa-blank.jpg';
import { fitSize } from './TemplateShaCard.jsx';

// PIXEL-FAITHFUL replica of the official SHA Heartsaver First Aid card
// (page 4 of SHA-TI.pdf). Yellow artwork with the baked-in
// "Hearts Savor First Aid" title erased — the course name now comes from the
// form (courseYellow). Yellow design + yellow title are fixed; only the words
// change.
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

export default function TemplateShaCardHsfa({ data, qr }) {
  const rows = [
    ['Registration ID:', data.registrationId],
    ['Issued:', fmtDate(data.validFrom)],
    ['Expired:', fmtDate(data.expiryDate)],
    ['eCertificateID:', data.eCertificateID],
    ['Training Center:', data.trainingCenter],
  ];
  const title = String(data.courseName || 'SHA HSFA CPR AED COURSE');

  return (
    <div className="cert-sha-card">
      <img className="sha-bg" src={bg} alt="" />

      <div
        className="sha-card-title"
        style={{ fontSize: `${fitSize(title, 5.9).toFixed(2)}cqw`, color: '#f3e814' }}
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
