import QRCode from 'qrcode';

// Single source of truth for the dynamic verification URL.
// The QR code ALWAYS encodes this URL with the record's eCertificate ID.
// The /Certificates/VerifyECertifictae page reads LIVE data from the DB,
// so later edits are reflected without changing the QR.
export const VERIFY_BASE = 'https://shacpr-org-se.vercel.app/Certificates/VerifyECertifictae';

export function verifyUrl(eCertificateID) {
  return `${VERIFY_BASE}?id=${encodeURIComponent((eCertificateID || '').trim())}`;
}

// Exact dynamic verify URL from the eCertificate ID, error-correction M,
// quiet zone 2 — real-scannable QR.
export function makeVerifyQr(eCertificateID) {
  return QRCode.toDataURL(verifyUrl(eCertificateID), {
    width: 300,
    margin: 2,
    errorCorrectionLevel: 'M',
  });
}
