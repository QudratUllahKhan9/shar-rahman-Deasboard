import QRCode from 'qrcode';
import { idForPage, PAGE_ID_KIND } from './coursePages.js';

// Dynamic verification URL. The QR carries the ID of THE CERTIFICATE it is
// printed on, plus which document of that certificate it is:
//
//   ?id=123-BLS&c=1    page 1 red certificate (SHA BLS PROVIDER)
//   ?id=123-HSFA&c=2   page 2 red certificate (SHA HSFA CPR AED COURSE)
//   ?id=123-BLS&c=3    page 3 blue BLS Provider card
//   ?id=123-HSFA&c=4   page 4 yellow Heartsaver First Aid card
//
// `?id=123` (base, no suffix) lists BOTH certificates with the same data.
export const VERIFY_BASE = 'https://shacpr-org-se.vercel.app/Certificates/VerifyECertifictae';

export const PAGE_KEYS = ['red1', 'red2', 'blue', 'yellow'];
export const PAGE_NUM = { red1: '1', red2: '2', blue: '3', yellow: '4' };

export function verifyUrl(eCertificateID, page = '') {
  const id = encodeURIComponent(String(eCertificateID || '').trim());
  const n = PAGE_NUM[page];
  const p = n ? `&c=${n}&page=${page}` : '';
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

// All four codes of one person, each on its own certificate ID.
export async function makeRecordQrs(record = {}) {
  const out = {};
  for (const key of PAGE_KEYS) {
    out[key] = await makeVerifyQr(idForPage(record, key), key);
  }
  return out;
}

export { idForPage, PAGE_ID_KIND };
