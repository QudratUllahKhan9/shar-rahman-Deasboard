import React from 'react';

// Shared live-preview certificate — mirrors the server PDF template layout.
// Logo/seal/signature slots are placeholders for your center's own images.
export default function CertTemplate({ data, qr, accent = '#d31027', accent2 = '#ea384d', bg = '#ffffff' }) {
  return (
    <div className="cert" style={{ '--accent': accent, '--accent2': accent2, '--bg': bg }}>
      <div className="hex-pat" />
      <svg className="swoosh" viewBox="0 0 1122 230" preserveAspectRatio="none">
        <path d="M0,150 C280,20 840,20 1122,150 L1122,0 L0,0 Z" fill="#ffffff" />
        <path d="M0,150 C280,20 840,20 1122,150" fill="none" stroke={accent} strokeWidth="16" strokeLinecap="round" />
        <path d="M0,170 C280,40 840,40 1122,170" fill="none" stroke={accent2} strokeWidth="7" strokeLinecap="round" opacity=".65" />
      </svg>

      <div className="logo logo-left">LOGO 1</div>
      <div className="logo logo-right">LOGO 2</div>

      <div className="title-wrap">
        <div className="cert-of">CERTIFICATE OF</div>
        <div className="cert-sub">Life Support Training</div>
      </div>

      <div className="holder-wrap">
        <div className="holder">{data.holderName}</div>
        <div className="completed">has successfully completed</div>
        <div className="course">{data.courseName}</div>
        {data.eCertificateID && <div className="ecert">eCertificateID :{data.eCertificateID}</div>}
      </div>

      <div className="training-center">TRAINING CENTER: <span>{data.trainingCenter}</span></div>

      <div className="dates">
        <div>Date of issue: <b>{data.validFrom}</b></div>
        <div>Date of expiry: <b>{data.expiryDate}</b></div>
      </div>

      <div className="signs">
        <div className="sign">
          <div className="script">Signature</div>
          <div className="name">Program Director</div>
          <div className="role">Training Center Committee</div>
        </div>
        <div className="seal">SEAL</div>
        <div className="sign">
          <div className="script">Signature</div>
          <div className="name">Medical Director</div>
          <div className="role">Training Center Committee</div>
        </div>
      </div>

      <img className="qr" src={qr} alt="verification QR" />
    </div>
  );
}
