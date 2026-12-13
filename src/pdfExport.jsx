import React from 'react';
import { createRoot } from 'react-dom/client';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { makeVerifyQr, verifyUrl } from './verifyUrl.js';

// Renders one already-mounted certificate node into a real .pdf file
// at Full HD+ resolution (html2canvas scale 3 ≈ 2800-2940 px wide).
export async function exportNodeAsPdf(node, eCertificateID) {
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  const imgs = Array.from(node.querySelectorAll('img'));
  await Promise.all(
    imgs.map((im) =>
      im.complete && im.naturalWidth > 0
        ? Promise.resolve()
        : new Promise((res) => { im.onload = res; im.onerror = res; })
    )
  );
  const canvas = await html2canvas(node, {
    scale: 3,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
  });
  const w = node.offsetWidth;
  const h = node.offsetHeight;
  const pdf = new jsPDF({
    orientation: w >= h ? 'landscape' : 'portrait',
    unit: 'px',
    format: [w, h],
    compress: true,
  });
  pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, w, h);
  const id = (eCertificateID || '').trim();
  pdf.save(id ? `certificate_${id}.pdf` : 'certificate.pdf');
}

// Builds (off-screen) the certificate for a stored record and downloads
// its PDF — used by the 📄 PDF button in the table. The QR inside encodes
// the dynamic verify URL built from the record's eCertificate ID.
export async function exportCertificatePdf(record, TemplateComponent) {
  const qr = await makeVerifyQr(record.eCertificateID);

  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:-10000px;top:0;';
  document.body.appendChild(host);
  const root = createRoot(host);
  root.render(<TemplateComponent data={record} qr={qr} />);
  await new Promise((res) => setTimeout(res, 350));
  try {
    await exportNodeAsPdf(host.firstElementChild, record.eCertificateID);
  } finally {
    root.unmount();
    host.remove();
  }
}

export { verifyUrl };

