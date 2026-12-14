import QRCode from 'qrcode';

// Single source of truth for the dynamic verification URL.
//
// The QR always encodes THIS record's eCertificateID, plus WHICH document it is
// (`page`). One record prints four different documents — red cert 1, red cert 2,
// blue BLS card, yellow HSFA card — and each has its own course name, so the
// QR has to say which one was scanned. Without `page` the verify page falls
// back to the record's own `courseName`.
//
//   ?id=112290&page=red1     -> page 1 red certificate
//   ?id=112290&page=red2     -> page 2 red certificate
//   ?id=112290&page=blue     -> blue BLS Provider card
//   ?id=112290&page=yellow   -> yellow HSFA card
export const VERIFY_BASE = 'https://shacpr-org-se.vercel.app/Certificates/VerifyECertifictae';

export const PAGE_KEYS = ['red1', 'red2', 'blue', 'yellow'];

export function verifyUrl(eCertificateID, page = '') {
  const id = encodeURIComponent((eCertificateID || '').trim());
  const p = PAGE_KEYS.includes(page) ? `&page=${page}` : '';
  return `${VERIFY_BASE}?id=${id}${p}`;
}

// Real-scannable QR (error-correction M, quiet zone 2).
export function makeVerifyQr(eCertificateID, page = '') {
  return QRCode.toDataURL(verifyUrl(eCertificateID, page), {
    width: 300,
    margin: 2,
    errorCorrectionLevel: 'M',
  });
}

// All four codes for one record, keyed by page.
export async function makePageQrs(eCertificateID) {
  const out = {};
  for (const key of PAGE_KEYS) out[key] = await makeVerifyQr(eCertificateID, key);
  return out;
}
