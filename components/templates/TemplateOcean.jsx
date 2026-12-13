import React from 'react';
import CertTemplate from './CertTemplate.jsx';

export default function TemplateOcean({ data, qr }) {
  return <CertTemplate data={data} qr={qr} accent="#0e7490" accent2="#22b8cf" bg="#f0f9ff" />;
}
