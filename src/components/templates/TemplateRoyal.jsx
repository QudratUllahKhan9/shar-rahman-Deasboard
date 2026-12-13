import React from 'react';
import CertTemplate from './CertTemplate.jsx';

export default function TemplateRoyal({ data, qr }) {
  return <CertTemplate data={data} qr={qr} accent="#4c1d95" accent2="#7c3aed" bg="#f5f3ff" />;
}
