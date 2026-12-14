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


// ---------------------------------------------------------------------------
// 4-page Zaheer-style bundle (exact structure of
// "ZAHEER AHMED NAZIR AHMED-SHA-TI.pdf"):
//   page 1 — A4 certificate, primary course   (landscape 3508x2480)
//   page 2 — A4 certificate, secondary course (landscape 3508x2480)
//   page 3 — BLS Provider card                (portrait  1064x1494)
//   page 4 — Heartsaver First Aid card        (portrait  1064x1494)
// Only the input fields (name, course, dates, registration ID,
// eCertificateID, training center) vary — layout, artwork, fonts and
// positions are the fixed SHA-TI design.
// `templates` = [[Component, dataOverride], ...] in page order.
export async function exportZaheerBundlePdf(record, templates) {
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  const qr = await makeVerifyQr(record.eCertificateID);

  const hosts = [];
  const roots = [];
  try {
    for (const [T, override] of templates) {
      const host = document.createElement('div');
      host.style.cssText = 'position:fixed;left:-10000px;top:0;';
      document.body.appendChild(host);
      const root = createRoot(host);
      root.render(<T data={{ ...record, ...override }} qr={qr} />);
      hosts.push(host);
      roots.push(root);
    }
    await new Promise((res) => setTimeout(res, 400));

    const canvases = [];
    for (const host of hosts) {
      const node = host.firstElementChild;
      const imgs = Array.from(node.querySelectorAll('img'));
      await Promise.all(
        imgs.map((im) =>
          im.complete && im.naturalWidth > 0
            ? Promise.resolve()
            : new Promise((res) => { im.onload = res; im.onerror = res; })
        )
      );
      canvases.push(
        await html2canvas(node, {
          scale: 3, useCORS: true, backgroundColor: '#ffffff', logging: false,
        })
      );
    }

    const dim = (i) => {
      const node = hosts[i].firstElementChild;
      return [node.offsetWidth, node.offsetHeight];
    };
    const put = (i) => {
      const [w, h] = dim(i);
      pdf.addImage(canvases[i].toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, w, h);
    };

    const [w1, h1] = dim(0);
    const pdf = new jsPDF({
      orientation: w1 >= h1 ? 'landscape' : 'portrait',
      unit: 'px', format: [w1, h1], compress: true,
    });
    put(0);
    for (let i = 1; i < hosts.length; i++) {
      const [w, h] = dim(i);
      pdf.addPage([w, h], w >= h ? 'landscape' : 'portrait');
      put(i);
    }

    const id = (record.eCertificateID || '').trim();
    pdf.save(id ? `certificate_${id}_4page.pdf` : 'certificate_4page.pdf');
  } finally {
    roots.forEach((r) => r.unmount());
    hosts.forEach((h) => h.remove());
  }
}

// Secondary course for page 2 of the bundle — the "other" SHA course.
export const otherCourseOf = (courseName) =>
  /hsfa|heartsaver|first aid/i.test(courseName || '')
    ? 'SHA BLS PROVIDER'
    : 'SHA HSFA CPR AED COURSE';
