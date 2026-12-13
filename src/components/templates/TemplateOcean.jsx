import React from 'react';
import CertTemplate from './CertTemplate.jsx';

export default function TemplateOcean({ data, qr, view }) {
  return <CertTemplate data={data} qr={qr} view={view} accent="#c4161c" accent2="#e02424" bg="#ffffff" />;
}
