import React, { useEffect, useState, useRef } from 'react';
import QRCode from 'qrcode';
import TemplateShaOriginal from './templates/TemplateShaOriginal.jsx';
import TemplateShaCard from './templates/TemplateShaCard.jsx';
import TemplateShaCardHsfa from './templates/TemplateShaCardHsfa.jsx';
import { verifyUrl, makeVerifyQr } from '../verifyUrl.js';
import { bundlePages } from '../pdfExport.jsx';
import { resolvePageCourses, resolveIds, idForPage } from '../coursePages.js';

export const TEMPLATE_META = {
  sha_original:  { component: TemplateShaOriginal,  label: 'SHA Original Certificate', qrPage: 'red1' },
  sha_card:      { component: TemplateShaCard,      label: 'SHA BLS Provider Card',    qrPage: 'blue' },
  sha_card_hsfa: { component: TemplateShaCardHsfa,  label: 'SHA Heartsaver First Aid Card', qrPage: 'yellow' },
};

function Thumb({ page, qr }) {
  const isCert = page.kind === 'cert';
  const w = isCert ? 900 : 532;
  const h = isCert ? 900 * (2480 / 3508) : 532 * (1494 / 1064);
  const s = isCert ? 0.32 : 0.27;
  const T = page.Component;
  return (
    <figure className={`bundle-item bundle-${page.colour}`}>
      <div className="bundle-frame" style={{ width: w * s, height: h * s }}>
        <div className="bundle-inner" style={{ width: w, transform: `scale(${s})` }}>
          <T data={page.data} qr={qr} />
        </div>
      </div>
      <figcaption>
        {page.title}
        <br />
        <small className="qr-note">QR → {verifyUrl(page.id)}</small>
      </figcaption>
    </figure>
  );
}

export default function LivePreview({ form }) {
  const [qrs, setQrs] = useState({});
  const [busy, setBusy] = useState(false);
  const stageRef = useRef(null);

  const courses = resolvePageCourses(form);
  const ids = resolveIds(form);
  const meta = TEMPLATE_META[form.template] || TEMPLATE_META.sha_original;
  const T = meta.component;

  // page 1/3 = ID 1, page 2/4 = ID 2 — har QR me bas apna number
  useEffect(() => {
    let alive = true;
    (async () => {
      const next = {};
      for (const key of ['red1', 'red2', 'blue', 'yellow']) {
        next[key] = await makeVerifyQr(idForPage(form, key));
      }
      if (alive) setQrs(next);
    })();
    return () => { alive = false; };
  }, [form.eCertificateID, form.eCertificateID2]);

  const singleId = idForPage(form, meta.qrPage);
  const singleData =
    form.template === 'sha_card'
      ? { ...form, courseName: courses.blue, eCertificateID: ids.id1 }
      : form.template === 'sha_card_hsfa'
        ? { ...form, courseName: courses.yellow, eCertificateID: ids.id2 }
        : { ...form, courseName: courses.red1, eCertificateID: ids.id1 };

  const pages = bundlePages(form);

  const downloadPdf = async () => {
    const node = stageRef.current?.firstElementChild;
    if (!node || busy) return;
    setBusy(true);
    try {
      const { exportNodeAsPdf } = await import('../pdfExport.jsx');
      await exportNodeAsPdf(node, singleId);
    } finally {
      setBusy(false);
    }
  };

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
    const canvas = await QRCode.toCanvas(verifyUrl(singleId), {
      width: 1024, margin: 2, errorCorrectionLevel: 'M',
    });
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `qrcode_${(singleId || 'preview').trim()}.png`;
    a.click();
  };

  return (
    <div className="card preview-card">
      <h2>👁 Live Preview — {meta.label}</h2>
      <p className="hint">
        Page 1 + 3 par <b>ID 1 = {ids.id1 || '—'}</b> · page 2 + 4 par{' '}
        <b>ID 2 = {ids.id2 || '—'}</b>. QR me sirf yahi number jaata hai — koi{' '}
        <b>c=</b>, <b>page=</b> ya <b>-BLS / -HSFA</b> suffix nahi.
      </p>
      <div
        className="preview-stage"
        ref={stageRef}
        style={{
          aspectRatio: form.template === 'sha_original' ? 3508 / 2480 : 1064 / 1494,
          minWidth: '100%',
        }}
      >
        <T data={singleData} qr={qrs[meta.qrPage]} />
      </div>
      <div className="btn-row">
        <button className="btn primary" onClick={downloadPdf} disabled={busy}>
          {busy ? '⏳ …' : '⬇ PDF (Full HD)'}
        </button>
        <button className="btn primary" onClick={downloadBundle} disabled={busy}>
          {busy ? '⏳ …' : '⬇ PDF (4-page bundle)'}
        </button>
        <button className="btn ghost" onClick={downloadQr}>⬇ QR (PNG 1024px)</button>
      </div>

      <h3 className="bundle-title">🧾 4-page bundle — bilkul yahi PDF me jaayega</h3>
      <div className="bundle-strip">
        {pages.map((p) => <Thumb key={p.key} page={p} qr={qrs[p.qrPage]} />)}
      </div>
    </div>
  );
}
