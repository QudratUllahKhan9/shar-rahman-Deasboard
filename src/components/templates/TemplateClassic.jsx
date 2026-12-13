import React from 'react';
import CertTemplate from './CertTemplate.jsx';

// Exact SHA PDF design (icons, colors, fonts, positions) — same PDF template
// for every theme; accents are kept for backward compatibility only.
export default function TemplateClassic({ data, qr, view }) {
  return <CertTemplate data={data} qr={qr} view={view} accent="#c4161c" accent2="#e02424" bg="#ffffff" />;
}
