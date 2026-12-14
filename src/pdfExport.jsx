import React from 'react';
import { createRoot } from 'react-dom/client';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { makeVerifyQr, verifyUrl } from './verifyUrl.js';
import {
  COURSE_BLS,
  COURSE_HSFA,
  normalizeCourse,
  otherCourseOf,
} from './courseMap.js';
import TemplateShaOriginal from './components/templates/TemplateShaOriginal.jsx';
import TemplateShaCard from './components/templates/TemplateShaCard.jsx';
import TemplateShaCardHsfa from './components/templates/TemplateShaCardHsfa.jsx';

export { otherCourseOf, normalizeCourse, COURSE_BLS, COURSE_HSFA };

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
// its PDF — used by the 📄 PDF button in the table.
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
// 4-page bundle — ONE definition shared by the live preview gallery and the
// PDF export, so what you see on screen is exactly what lands in the file.
//
//   page 1  A4 certificate, selected course   (red, landscape)
//   page 2  A4 certificate, opposite course   (red, landscape)
//   page 3  BLS Provider card                 (blue,  portrait)
//   page 4  Heartsaver First Aid card         (yellow, portrait)
//
// Everything that varies lives in the `data` object of each page:
// holder name, course, dates, REGISTRATION ID, eCertificateID, training center.
export function bundlePages(record = {}) {
  const primary = normalizeCourse(record.courseName);
  const secondary = otherCourseOf(primary);

  return [
    {
      key: 'p1',
      kind: 'cert',
      title: `Page 1 · Certificate — ${primary}`,
      Component: TemplateShaOriginal,
      data: { ...record, courseName: primary },
    },
    {
      key: 'p2',
      kind: 'cert',
      title: `Page 2 · Certificate — ${secondary}`,
      Component: TemplateShaOriginal,
      data: { ...record, courseName: secondary },
    },
    {
      key: 'p3',
      kind: 'card',
      title: `Page 3 · BLS Provider card (blue) — ${COURSE_BLS}`,
      Component: TemplateShaCard,
      data: { ...record, courseName: COURSE_BLS },
    },
    {
      key: 'p4',
      kind: 'card',
      title: `Page 4 · Heartsaver First Aid card (yellow) — ${COURSE_HSFA}`,
      Component: TemplateShaCardHsfa,
      data: { ...record, courseName: COURSE_HSFA },
    },
  ];
}

// The classic 4-page "ZAHEER"-style bundle PDF.
export async function exportZaheerBundlePdf(record) {
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  const qr = await makeVerifyQr(record.eCertificateID);
  const pages = bundlePages(record);

  const hosts = [];
  const roots = [];
  try {
    for (const page of pages) {
      const host = document.createElement('div');
      host.style.cssText = 'position:fixed;left:-10000px;top:0;';
      document.body.appendChild(host);
      const root = createRoot(host);
     const T = page.Component;
      root.render(<T data={page.data} qr={qr} />);
      hosts.push(host);
      roots.push(root);
    }
    await new Promise((res) => setTimeout(res, 450));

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
    const [w1, h1] = dim(0);
    const pdf = new jsPDF({
      orientation: w1 >= h1 ? 'landscape' : 'portrait',
      unit: 'px', format: [w1, h1], compress: true,
    });
    const put = (i) => {
      const [w, h] = dim(i);
      pdf.addImage(canvases[i].toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, w, h);
    };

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
