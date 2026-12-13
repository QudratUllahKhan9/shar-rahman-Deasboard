import React from 'react';
import bg from '../../assets/classic-bg.svg';

// PIXEL-FAITHFUL replica of cert_1236.pdf (A4 landscape, 841.89 x 595.28 pt).
// All decorative artwork (red double swoosh, dotted circle pattern, dashed
// LOGO HERE boxes, name/date underlines, dashed seal circle, QR frame) comes
// from the PDF's own vector drawings (506 shapes -> SVG). Every static text
// span is re-rendered with the exact original font/size/color/position:
//   CERTIFICATE OF   Helvetica-Bold 48pt  #d31027   top 111.1pt
//   Life Support...  Helvetica-Bold 22pt  #ea384d   top 174.3pt
//   holder           Times-Bold     25pt  #111111   top 269pt
//   completed        Times-Italic   14pt  #555555   top 322.2pt
//   course           Helvetica-Bold 19pt  #111111   top 343.3pt
//   eCertificateID   Helvetica-Bold 11pt  #222222   top 376.1pt
//   TC block         Helvetica-Bold/Regular 11pt  x=44  top 434.1pt
//   dates            Times-Italic 13 labels + Times-Bold 13 values, y=448
//   Signature        Times-Italic   28pt  #1b3fa0   x=132 / x=602, y=497.5
//   SEAL             Helvetica      9pt   #4a6fb5   centered
// QR: 62x62pt at (749.9, 493.3) — URL /Certificates/VerifyECertifictae?id=<id>
const fmtDate = (d) => {
  if (!d) return '';
  const dt = new Date(d);
  if (isNaN(dt)) return d;
  return dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

export default function TemplateClassicV2({ data, qr }) {
  return (
    <div className="cert-cls">
      <img className="sha-bg" src={bg} alt="" />

      {/* logo placeholder labels (dashed boxes are in the SVG) */}
      <div className="cls-logo cls-logo-l">LOGO HERE</div>
      <div className="cls-logo cls-logo-r">LOGO HERE</div>

      <div className="cls-title">CERTIFICATE OF</div>
      <div className="cls-subtitle">Life Support Training</div>

      <div className="cls-name">{data.holderName}</div>
      <div className="cls-completed">has successfully completed</div>
      <div className="cls-course">{data.courseName}</div>
      {data.eCertificateID && (
        <div className="cls-ecert">eCertificateID :{data.eCertificateID}</div>
      )}

      <div className="cls-tc">
        <b>TRAINING CENTER:</b>
        <br />
        {data.trainingCenter}
      </div>

      <div className="cls-date cls-date-issue">
        <i>Date of issue:</i> <b>{fmtDate(data.validFrom)}</b>
      </div>
      <div className="cls-date cls-date-expiry">
        <i>Date of expiry:</i> <b>{fmtDate(data.expiryDate)}</b>
      </div>

      <div className="cls-sign cls-sign-l">
        <div className="cls-script">Signature</div>
        <div className="cls-sign-name">Program Director</div>
        <div className="cls-sign-role">Training Center Committee</div>
      </div>

      <div className="cls-seal">SEAL</div>

      <div className="cls-sign cls-sign-r">
        <div className="cls-script">Signature</div>
        <div className="cls-sign-name">Medical Director</div>
        <div className="cls-sign-role">Training Center Committee</div>
      </div>

      {qr && <img className="cls-qr" src={qr} alt="verification QR" />}
    </div>
  );
}
