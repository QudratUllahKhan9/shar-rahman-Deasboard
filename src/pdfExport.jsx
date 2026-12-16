import React from 'react';
import { createRoot } from 'react-dom/client';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { makeVerifyQr, verifyUrl } from './verifyUrl.js';
import { resolvePageCourses, resolveIds, idForPage, PAGE_COURSE_DEFAULTS } from './coursePages.js';
import TemplateShaOriginal from './components/templates/TemplateShaOriginal.jsx';
import TemplateShaCard from './components/templates/TemplateShaCard.jsx';
import TemplateShaCardHsfa from './components/templates/TemplateShaCardHsfa.jsx';

export { verifyUrl, PAGE_COURSE_DEFAULTS };

// Renders one already-mounted certificate node into a real .pdf file
// at Full HD+ resolution (html2canvas scale 3).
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
    scale: 3, useCORS: true, backgroundColor: '#ffffff', logging: false,
  });
  const w = node.offsetWidth;
  const h = node.offsetHeight;
  const pdf = new jsPDF({
    orientation: w >= h ? 'landscape' : 'portrait',
    unit: 'px', format: [w, h], compress: true,
  });
  pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, w, h);
  const id = (eCertificateID || '').trim();
  pdf.save(id ? `certificate_${id}.pdf` : 'certificate.pdf');
}

// ---------------------------------------------------------------------------
// The 4-page bundle — ONE definition shared by the live preview gallery and
// the PDF export, so the screen and the file can never disagree.
//
//   page 1  RED certificate      courseRed1   ID …-BLS    (SHA BLS PROVIDER)
//   page 2  RED certificate      courseRed2   ID …-HSFA   (SHA HSFA CPR AED COURSE)
//   page 3  BLUE BLS card        courseBlue   ID …-BLS    (SHA BLS Provider)
//   page 4  YELLOW HSFA card     courseYellow ID …-HSFA   (SHA HSFA CPR AED COURSE)
//
// Each page prints the PLAIN base id ("123") and its QR carries that same
// number: ?id=123&c=1 … &c=4. The page number picks WHICH certificate of that
// person is displayed, so page 1 and page 2 show different courses while the
// printed ID stays the clean number. A different number (124) = different person.
export function bundlePages(record = {}) {
  const c = resolvePageCourses(record);
  const ids = resolveIds(record);
  const baseId = ids.base; // plain "123" — QR aur print dono par yahi
  const base = { ...record };

  return [
    {
      key: 'p1', qrPage: 'red1', kind: 'cert', colour: 'red', id: baseId,
      title: `Page 1 · Red certificate — ${c.red1} (${baseId || 'no ID'})`,
      Component: TemplateShaOriginal,
      data: { ...base, courseRed1: c.red1, courseName: c.red1, eCertificateID: baseId },
    },
    {
      key: 'p2', qrPage: 'red2', kind: 'cert', colour: 'red', id: baseId,
      title: `Page 2 · Red certificate — ${c.red2} (${baseId || 'no ID'})`,
      Component: TemplateShaOriginal,
      data: { ...base, courseRed2: c.red2, courseName: c.red2, eCertificateID: baseId },
    },
    {
      key: 'p3', qrPage: 'blue', kind: 'card', colour: 'blue', id: baseId,
      title: `Page 3 · Blue BLS card — ${c.blue} (${baseId || 'no ID'})`,
      Component: TemplateShaCard,
      data: { ...base, courseBlue: c.blue, courseName: c.blue, eCertificateID: baseId },
    },
    {
      key: 'p4', qrPage: 'yellow', kind: 'card', colour: 'yellow', id: baseId,
      title: `Page 4 · Yellow HSFA card — ${c.yellow} (${baseId || 'no ID'})`,
      Component: TemplateShaCardHsfa,
      data: { ...base, courseYellow: c.yellow, courseName: c.yellow, eCertificateID: baseId },
    },
  ];
}

// QR images for all four pages of one record (each on its own ID).
export async function bundleQrs(record = {}) {
  const out = {};
  for (const p of bundlePages(record)) {
    out[p.qrPage] = await makeVerifyQr(p.id, p.qrPage);
  }
  return out;
}

// The 4-page "ZAHEER"-style bundle PDF.
export async function exportZaheerBundlePdf(record) {
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  const pages = bundlePages(record);
  const qrs = {};
  for (const p of pages) qrs[p.qrPage] = await makeVerifyQr(p.id, p.qrPage);

  const hosts = [];
  const roots = [];
  try {
    for (const page of pages) {
      const host = document.createElement('div');
      host.style.cssText = 'position:fixed;left:-10000px;top:0;';
      document.body.appendChild(host);
      const root = createRoot(host);
      const T = page.Component;
      root.render(<T data={page.data} qr={qrs[page.qrPage]} />);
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

    const baseId = String(record.eCertificateID || '').replace(/-(BLS|HSFA)$/i, '').trim();
    pdf.save(baseId ? `certificate_${baseId}_4page.pdf` : 'certificate_4page.pdf');
  } finally {
    roots.forEach((r) => r.unmount());
    hosts.forEach((h) => h.remove());
  }
}
