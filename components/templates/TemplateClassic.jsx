import React from 'react';
import CertTemplate from './CertTemplate.jsx';

export default function TemplateClassic({ data, qr }) {
  return <CertTemplate data={data} qr={qr} accent="#d31027" accent2="#ea384d" bg="#ffffff" />;
}
