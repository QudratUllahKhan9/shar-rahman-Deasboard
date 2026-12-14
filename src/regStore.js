// Registration ID store — survives a page reload and can be changed any time.
//
// The backend historically dropped `registrationId` from the payload, so the
// ID is kept in two places:
//   1. the certificate record itself (once the API accepts the field), and
//   2. this local cache, keyed by eCertificateID.
// A saved value is re-hydrated into every record that is missing it, so the
// blue BLS card and the yellow HSFA card always print the same ID.
const KEY = 'certRegIds';

const readAll = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}') || {};
  } catch {
    return {};
  }
};

const norm = (id) => String(id || '').trim();

export const getRegId = (eCertificateID) => {
  const k = norm(eCertificateID);
  if (!k) return '';
  return readAll()[k] || '';
};

export const setRegId = (eCertificateID, value) => {
  const k = norm(eCertificateID);
  if (!k) return;
  const all = readAll();
  all[k] = String(value == null ? '' : value);
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* private mode / quota — the record itself is still authoritative */
  }
};

export const allRegIds = () => readAll();

// Fill in `registrationId` on stored records that do not carry one.
export const hydrateRegIds = (certs = []) =>
  certs.map((c) => ({
    ...c,
    registrationId: c.registrationId || getRegId(c.eCertificateID) || '',
  }));
