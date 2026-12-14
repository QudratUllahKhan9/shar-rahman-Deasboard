import React, { useEffect, useState, useRef } from 'react';
import QRCode from 'qrcode';
import TemplateShaOriginal from './templates/TemplateShaOriginal.jsx';
import TemplateShaCard from './templates/TemplateShaCard.jsx';
import TemplateShaCardHsfa from './templates/TemplateShaCardHsfa.jsx';
import { verifyUrl, makeVerifyQr } from '../verifyUrl.js';
import { bundlePages } from '../pdfExport.jsx';

export const TEMPLATE_OPTIONS = [
  { value: 'sha_original',  label: '1 — SHA Original Certificate (full page)' },
  { value: 'sha_card',      label: '2 — SHA BLS Provider Card' },
  { value: 'sha_card_hsfa', label: '3 — SHA Heartsaver First Aid Card (yellow)' },
];

export const TEMPLATE_META = {
  sha_original:  { component: TemplateShaOriginal,  label: 'SHA Original Certificate' },
  sha_card:      { component: TemplateShaCard,      label: 'SHA BLS Provider Card' },
  sha_card_hsfa: { component: TemplateShaCardHsfa,  label: 'SHA Heartsaver First Aid Card' },
};

// One small page of the 4-page bundle gallery.
function Thumb({ page, qr }) {
  const isCert = page.kind === 'cert';
  const w = isCert ? 900 : 532;
  const h = isCert ? 900 * (2480 / 3508) : 532 * (1494 / 1064);
  const s = isCert ? 0.32 : 0.27;
  const T = page.Component;
  return (
    <figure className="bundle-item">
      <div className="bundle-frame" style={{ width: w * s, height: h * s }}>
        <div className="bundle-inner" style={{ width: w, transform: `scale(${s})` }}>
          <T data={page.data} qr={qr} />
        </div>
      </div>
      <figcaption>{page.title}</figcaption>
    </figure>
  );
}

export default function LivePreview({ form }) {
  const [qr, setQr] = useState('');
  const [busy, setBusy] = useState(false);
  const stageRef = useRef(null);

  useEffect(() => {
    makeVerifyQr(form.eCertificateID).then(setQr);
  }, [form.eCertificateID]);

  const meta = TEMPLATE_META[form.template] || TEMPLATE_META.sha_original;
  const T = meta.component;
  const pages = bundlePages(form);

  // Full-HD+ export of the single design shown above.
  const downloadPdf = async () => {
    const node = stageRef.current?.firstElementChild;
    if (!node || busy) return;
    setBusy(true);
    try {
      const { exportNodeAsPdf } = await import('../pdfExport.jsx');
      await exportNodeAsPdf(node, form.eCertificateID);
    } finally {
      setBusy(false);
    }
  };

  // 4-page bundle: cert (this course) + cert (other course) + blue BLS card
  // + yellow HSFA card — exactly the four pages previewed below.
  const downloadBundle = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const { exportZaheerBundlePdf } = await import('../pdfExport.jsx');
      await exportZaheerBundlePdf(form);
    } finally {
      setBusy(false);
    }
  };

  const downloadQr = async () => {
    const url = verifyUrl(form.eCertificateID);
    const canvas = await QRCode.toCanvas(url, { width: 1024, margin: 2, errorCorrectionLevel: 'M' });
    const a = document.createElement('a');
    const id = (form.eCertificateID || 'preview').trim();
    a.href = canvas.toDataURL('image/png');
    a.download = `qrcode_${id}.png`;
    a.click();
  };

  return (
    <div className="card preview-card">
      <h2>👁 Live Preview — {meta.label}</h2>
      <p className="hint">
        QR me dynamic verify URL hota hai (eCertificate ID ke saath) — scan karne par
        verification page khulega jo live data dikhata hai.
      </p>
      <div
        className="preview-stage"
        ref={stageRef}
        style={{ aspectRatio: form.template === 'sha_original' ? 3508 / 2480 : 1064 / 1494, minWidth: '100%' }}
      >
        <T data={form} qr={qr} />
      </div>
      <div className="btn-row">
        <button className="btn primary" onClick={downloadPdf} disabled={busy}>
          {busy ? '⏳ …' : '⬇ PDF (Full HD)'}
        </button>
        <button className="btn primary" onClick={downloadBundle} disabled={busy}>
          {busy ? '⏳ …' : '⬇ PDF (4-page bundle)'}
        </button>
        <button className="btn ghost" onClick={downloadQr}>
          ⬇ QR (PNG 1024px)
        </button>
      </div>

      <h3 className="bundle-title">🧾 4-page bundle — exactly what the PDF will contain</h3>
      <p className="hint">
        Page 1 = jo course aapne chuna hai · Page 2 = doosra course ·
        Page 3 = blue BLS Provider card · Page 4 = yellow Heartsaver First Aid card.
        Registration ID chaaron pages par same record se aati hai.
      </p>
      <div className="bundle-strip">
        {pages.map((p) => (
          <Thumb key={p.key} page={p} qr={qr} />
        ))}
      </div>
    </div>
  );
}
