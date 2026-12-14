import React, { useEffect, useState, useRef } from 'react';
import QRCode from 'qrcode';
import TemplateShaOriginal from './templates/TemplateShaOriginal.jsx';
import TemplateShaCard from './templates/TemplateShaCard.jsx';
import TemplateShaCardHsfa from './templates/TemplateShaCardHsfa.jsx';
import { verifyUrl, makeVerifyQr } from '../verifyUrl.js';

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

// Shared QR builder moved to src/verifyUrl.js (single source of truth).

export default function LivePreview({ form }) {
  const [qr, setQr] = useState('');
  const [busy, setBusy] = useState(false);
  const stageRef = useRef(null);

  useEffect(() => {
    makeVerifyQr(form.eCertificateID).then(setQr);
  }, [form.eCertificateID]);

  const meta = TEMPLATE_META[form.template] || TEMPLATE_META.sha_original;
  const T = meta.component;

  // Full-HD+ export: capture the preview node at scale 3 (≈2800-2940 px wide).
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

  // 4-page bundle: cert (this course) + cert (other course) + both cards —
  // same page order and layout as the original Zaheer SHA-TI.pdf.
  const downloadBundle = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const { exportZaheerBundlePdf, otherCourseOf } = await import('../pdfExport.jsx');
      await exportZaheerBundlePdf(form, [
        [TemplateShaOriginal, { courseName: form.courseName }],
        [TemplateShaOriginal, { courseName: otherCourseOf(form.courseName) }],
        [TemplateShaCard, {}],
        [TemplateShaCardHsfa, {}],
      ]);
    } finally {
      setBusy(false);
    }
  };

  // Separate high-res QR PNG download (1024px).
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
          {busy ? '⏳ …' : '⬇ PDF (4-page Zaheer bundle)'}
        </button>
        <button className="btn ghost" onClick={downloadQr}>
          ⬇ QR (PNG 1024px)
        </button>
      </div>
    </div>
  );
}
