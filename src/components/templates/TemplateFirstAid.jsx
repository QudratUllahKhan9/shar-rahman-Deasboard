import React from 'react';
import bg from '../../assets/bg-firstaid.jpg';

// PIXEL-FAITHFUL template of "FIRST AID.pdf" (4872x3444 px artwork).
// Dynamic text was erased from the background; all static artwork
// (logos, CERTIFICATE OF, swooshes, underlines, signatures, seal) is
// the original. Dynamic fields placed at the exact detected coordinates:
//   name   ink-box x 16.93-83.05%, cap-top y 49.45%  (cap 141px)
//   course ink-box x 35.41-66.40%, top y ~57.6%
//   date labels x 27.09% / 51.56%, values x 37.32% / 62.36%, y 73.84%
//   TC block centered @ x 16.02%, lines from y 75.5%
//   QR (750,493)-(812,555)pt equivalent: x 79.56-94.40%, y 75.44-95.73%
const fmtDate = (d) => {
  if (!d) return '';
  const dt = new Date(d);
  if (isNaN(dt)) return d;
  return dt.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

export default function TemplateFirstAid({ data, qr }) {
  return (
    <div className="cert-fa">
      <img className="sha-bg" src={bg} alt="" />

      <div className="fa-name">{data.holderName}</div>
      <div className="fa-course">{data.courseName}</div>

      <div className="fa-datelabel" style={{ left: '27.09%' }}>Date of issue:</div>
      <div className="fa-dateval"  style={{ left: '37.32%' }}>{fmtDate(data.validFrom)}</div>
      <div className="fa-datelabel" style={{ left: '51.56%' }}>Date of expiry:</div>
      <div className="fa-dateval"  style={{ left: '62.36%' }}>{fmtDate(data.expiryDate)}</div>

      <div className="fa-tc">
        Training Center
        <br />
        Accredited by SHA
        <br />
        {data.trainingCenter}
      </div>

      {qr && <img className="fa-qr" src={qr} alt="verification QR" />}
    </div>
  );
}
