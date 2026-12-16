import QRCode from 'qrcode';
import { idForPage, PAGE_ID_KIND, cleanBase } from './coursePages.js';

// QR ab SIRF ek cheez rakhta hai: certificate ka apna number.
//
//   .../VerifyECertifictae?id=90901   page 1 red cert + page 3 blue card
//   .../VerifyECertifictae?id=90902   page 2 red cert + page 4 yellow card
//
// Koi "&c=2", koi "&page=red2", koi "-BLS"/"-HSFA" suffix nahi.
// Do certificate same dikh sakte hain, unke number alag  =  do alag URL.

export const VERIFY_BASE =
  (import.meta.env && import.meta.env.VITE_VERIFY_BASE) ||
  'https://shacpr-org-se.vercel.app/Certificates/VerifyECertifictae';

export const PAGE_KEYS = ['red1', 'red2', 'blue', 'yellow'];

// second arg (page) ab ignore hota hai — sirf number se URL banta hai
export function verifyUrl(eCertificateID) {
  return `${VERIFY_BASE}?id=${encodeURIComponent(cleanBase(eCertificateID))}`;
}

// Real-scannable QR (error-correction M, quiet zone 2).
export function makeVerifyQr(eCertificateID) {
  return QRCode.toDataURL(verifyUrl(eCertificateID), {
    width: 300,
    margin: 2,
    errorCorrectionLevel: 'M',
  });
}

// Har page ka QR — page 1/3 = ID 1, page 2/4 = ID 2.
export async function makeRecordQrs(record = {}) {
  const out = {};
  for (const key of PAGE_KEYS) {
    out[key] = await makeVerifyQr(idForPage(record, key));
  }
  return out;
}

export { idForPage, PAGE_ID_KIND, cleanBase };
