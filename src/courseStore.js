// Per-page course titles stored per record, so an edit survives a reload and
// stays with that eCertificateID (same idea as the Registration ID store).
const KEY = 'certPageCourses';

const readAll = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}') || {};
  } catch {
    return {};
  }
};

const norm = (id) => String(id || '').trim();

export const getPageCourses = (eCertificateID) => {
  const k = norm(eCertificateID);
  if (!k) return null;
  return readAll()[k] || null;
};

export const setPageCourses = (eCertificateID, courses) => {
  const k = norm(eCertificateID);
  if (!k) return;
  const all = readAll();
  all[k] = { ...(all[k] || {}), ...courses };
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* private mode / quota — the record itself stays authoritative */
  }
};

// Fill in the four course fields on API records that do not carry them.
export const hydratePageCourses = (certs = []) =>
  certs.map((c) => {
    const saved = getPageCourses(c.eCertificateID) || {};
    return {
      ...c,
      courseRed1: c.courseRed1 || saved.red1 || '',
      courseRed2: c.courseRed2 || saved.red2 || '',
      courseBlue: c.courseBlue || saved.blue || '',
      courseYellow: c.courseYellow || saved.yellow || '',
    };
  });
