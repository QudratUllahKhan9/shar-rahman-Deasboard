import React from 'react';
import certBg from '../../assets/sha/cert-bg.jpg';
import cardBls from '../../assets/sha/card-bls.jpg';
import cardHsfa from '../../assets/sha/card-hsfa.jpg';

// ============================================================================
// Exact replica of the official SHA certificate PDF
// (ZAHEER AHMED NAZIR AHMED-SHA-TI.pdf, 4 pages):
//   pages 1-2 : A4 certificate -> 3508 x 2480 pt
//   pages 3-4 : ID card        -> 1064 x 1494 pt
// Every text element is placed at the PDF's own point coordinates (scaled to
// the preview width) with the PDF's own fonts (Times-Bold / ArialMT) and
// sizes, so icons, colors, fonts, sizes and positions match the PDF exactly.
// Logos, signatures, seal, heart watermark and the red/blue artwork are the
// PDF's own background graphics, extracted at full resolution into
// src/assets/sha/ (cert-bg.jpg, card-bls.jpg, card-hsfa.jpg).
// ============================================================================

const CERT_W = 3508, CERT_H = 2480; // A4 landscape page box (pt)
const CARD_W = 1064, CARD_H = 1494; // ID card page box (pt)

// Format a date as "Nov 04 2026" (the PDF's exact date style).
// Date-only strings (YYYY-MM-DD) are parsed as plain calendar dates so no
// timezone offset can shift the day by one.
const fmtDate = (d) => {
  if (!d) return '';
  if (/^\d{4}-\d{2}-\d{2}/.test(d)) {
    const [y, m, day] = String(d).slice(0, 10).split('-').map(Number);
    const mo = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1];
    if (mo) return `${mo} ${String(day).padStart(2, '0')} ${y}`;
  }
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return String(d);
  const m = dt.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
  return `${m} ${String(dt.getUTCDate()).padStart(2, '0')} ${dt.getUTCFullYear()}`;
};

// One PDF text span. x / y / s are in PDF point units, scaled by S.
function Txt({ S, x, y, s, arial, block, children }) {
  return (
    <div
      style={{
        position: 'absolute',
        left: block ? 0 : x * S,
        top: y * S,
        width: block ? '100%' : undefined,
        textAlign: block ? 'center' : 'left',
        fontSize: s * S,
        lineHeight: 1,
        whiteSpace: 'pre',
        margin: 0,
        fontFamily: arial
          ? 'Arial, ArialMT, Helvetica, sans-serif'
          : "'Times New Roman', Times, serif",
        fontWeight: 'bold',
        color: '#000',
      }}
    >
      {children}
    </div>
  );
}

export default function CertTemplate({ data = {}, qr, view = 'cert' }) {
  const holder = data.holderName || '';
  const course = data.courseName || '';
  const ecert = data.eCertificateID || '';
  const center = (data.trainingCenter || 'EASTERN UNITED TRAINING CENTER').toUpperCase();
  const issued = fmtDate(data.validFrom);
  const expired = fmtDate(data.expiryDate);

  // ---- A4 certificate (PDF pages 1-2) --------------------------------------
  if (view !== 'card') {
    const S = 900 / CERT_W;
    const centerWords = center.split(/\s+/);
    const half = Math.ceil(centerWords.length / 2);

    return (
      <div
        className="cert"
        style={{
          width: 900,
          height: Math.round((900 * CERT_H) / CERT_W),
          background: '#fff',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 8px 24px rgba(15,23,42,.18)',
        }}
      >
        <img
          className="cert-bg"
          src={certBg}
          alt=""
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
        />

        {/* holder name — Times-Bold 100pt @ (1010, 1195.6) */}
        <Txt S={S} block x={1010} y={1195.6} s={100}>{holder}</Txt>

        {/* course — ArialMT 75pt @ (1438.7, 1546.8) */}
        <Txt S={S} block x={1438.7} y={1546.8} s={75} arial>{course}</Txt>

        {/* eCertificateID — ArialMT 50pt @ (1461, 1666.2) */}
        <Txt S={S} block x={1461} y={1666.2} s={50} arial>{`eCertificateID :${ecert}`}</Txt>

        {/* dates — Times-Bold 50pt @ (1304.4, 1837.8); aligned to the
            "Date of issue / Date of expiry" underlines of the background */}
        <Txt S={S} x={1304.4} y={1837.8} s={50}>
          {`${issued}${' '.repeat(50)}${expired}`}
        </Txt>

        {/* training center — Times-Bold 40pt @ (150.8, 1848.2 / 1898.2 / 1938.2) */}
        <Txt S={S} x={150.8} y={1848.2} s={40}>TRAINING CENTER:</Txt>
        <Txt S={S} x={150.8} y={1898.2} s={40}>{centerWords.slice(0, half).join(' ')}</Txt>
        <Txt S={S} x={150.8} y={1938.2} s={40}>{centerWords.slice(half).join(' ')}</Txt>

        {/* verification QR — 150 x 150 pt @ (2800, 2230) */}
        {qr && (
          <img
            className="cert-qr"
            src={qr}
            alt="verification QR"
            style={{ left: 2800 * S, top: 2230 * S, width: 150 * S, height: 150 * S }}
          />
        )}
      </div>
    );
  }

  // ---- ID card (PDF pages 3-4) ---------------------------------------------
  const S = 420 / CARD_W;
  const isHsfa = /HSFA|FIRST AID|HEARTSAVER/i.test(course);
  const rows = [
    ['Registration ID:', data.registrationId || '439462'],
    ['Issued:', issued],
    ['Expired:', expired],
    ['eCertificateID:', ecert],
    ['Training Center:', center],
  ];
  const ys = [396.1, 420.1, 444.1, 468.1, 492.1];

  return (
    <div
      className="cert"
      style={{
        width: 420,
        height: Math.round((420 * CARD_H) / CARD_W),
        background: '#fff',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 8px 24px rgba(15,23,42,.18)',
      }}
    >
      <img
        className="cert-bg"
        src={isHsfa ? cardHsfa : cardBls}
        alt=""
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
      />

      {/* holder name — Times-Bold 35pt @ (206.4, 338.5) */}
      <Txt S={S} block x={206.4} y={338.5} s={35}>{holder}</Txt>

      {rows.map(([label, value], i) => (
        <React.Fragment key={label}>
          <Txt S={S} x={136.4} y={ys[i]} s={20}>{label}</Txt>
          <Txt S={S} x={336.4} y={ys[i]} s={20}>{value}</Txt>
        </React.Fragment>
      ))}

      {/* verification QR — 150 x 150 pt @ (800, 394) */}
      {qr && (
        <img
          className="cert-qr"
          src={qr}
          alt="verification QR"
          style={{ left: 800 * S, top: 394 * S, width: 150 * S, height: 150 * S }}
        />
      )}
    </div>
  );
}
