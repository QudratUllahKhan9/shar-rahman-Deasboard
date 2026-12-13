import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import TemplateClassic from './templates/TemplateClassic.jsx';
import TemplateOcean from './templates/TemplateOcean.jsx';
import TemplateRoyal from './templates/TemplateRoyal.jsx';

export default function LivePreview({ form }) {
  const [qr, setQr] = useState('');
  const [view, setView] = useState('cert');

  useEffect(() => {
    const url = form.eCertificateID
      ? `${window.location.origin}/verify/${encodeURIComponent(form.eCertificateID)}`
      : `${window.location.origin}/verify/preview`;
    QRCode.toDataURL(url, { width: 300, margin: 1 }).then(setQr);
  }, [form.eCertificateID]);

  const templates = {
    classic: TemplateClassic,
    ocean: TemplateOcean,
    royal: TemplateRoyal,
  };
  const T = templates[form.template] || TemplateClassic;

  return (
    <div className="card preview-card">
      <h2>👁 Live Preview</h2>
      <p className="hint">
        Exact SHA PDF layout — icons, colors, fonts, sizes and positions match the certificate PDF.
      </p>

      <div className="preview-tabs">
        <button
          type="button"
          className={view === 'cert' ? 'on' : ''}
          onClick={() => setView('cert')}
        >
          Certificate (A4)
        </button>
        <button
          type="button"
          className={view === 'card' ? 'on' : ''}
          onClick={() => setView('card')}
        >
          ID Card
        </button>
      </div>

      <div className="preview-stage">
        <T data={form} qr={qr} view={view} />
      </div>
    </div>
  );
}
