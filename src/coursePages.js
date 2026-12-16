// Per-page course titles + WHICH eCertificate ID that page belongs to.
//
// One person = TWO course certificates, each with its OWN eCertificate ID,
// sharing the same holder data:
//
//   BLS  -> page 1 red certificate  (SHA BLS PROVIDER)   + page 3 blue card
//   HSFA -> page 2 red certificate  (SHA HSFA CPR AED COURSE) + page 4 yellow card
//
// IMPORTANT: the suffix lives ONLY inside the database. Everything the user
// sees — the printed eCertificateID and the QR payload — carries the PLAIN
// base id (`123`). Which certificate a scan shows is decided by the page
// number in the URL (`&c=1 … &c=4`), never by an ID suffix.

export const PAGE_COURSE_DEFAULTS = {
  red1: 'SHA BLS PROVIDER',
  red2: 'SHA HSFA CPR AED COURSE',
  blue: 'SHA BLS Provider',
  yellow: 'SHA HSFA CPR AED COURSE',
};

export const PAGE_COURSES = [
  { key: 'red1',   field: 'courseRed1',   page: 'Page 1', design: 'Red certificate',       doc: 'Certificate',               idKind: 'bls',  chip: '#d31027', tone: '#ffffff' },
  { key: 'red2',   field: 'courseRed2',   page: 'Page 2', design: 'Red certificate (2nd)', doc: 'Certificate (2)',           idKind: 'hsfa', chip: '#d31027', tone: '#ffffff' },
  { key: 'blue',   field: 'courseBlue',   page: 'Page 3', design: 'Blue BLS card',         doc: 'BLS Provider Card',         idKind: 'bls',  chip: '#1b62a8', tone: '#ffffff' },
  { key: 'yellow', field: 'courseYellow', page: 'Page 4', design: 'Yellow HSFA card',      doc: 'Heartsaver First Aid Card', idKind: 'hsfa', chip: '#ffd400', tone: '#4a3b00' },
];

export const PAGE_COURSE_FIELD = PAGE_COURSES.reduce((m, p) => { m[p.key] = p.field; return m; }, {});
export const PAGE_DOC_LABEL = PAGE_COURSES.reduce((m, p) => { m[p.key] = p.doc; return m; }, {});
export const PAGE_ID_KIND = PAGE_COURSES.reduce((m, p) => { m[p.key] = p.idKind; return m; }, {});

// Which ID a page prints, and what that certificate is called.
export const ID_SUFFIX = { bls: '-BLS', hsfa: '-HSFA' };
export const ID_FIELD = { bls: 'eCertificateIDBls', hsfa: 'eCertificateIDHsfa' };
export const ID_LABEL = {
  bls: 'SHA BLS Provider',
  hsfa: 'SHA HSFA CPR AED COURSE',
};
export const ID_DOC_LABEL = {
  bls: 'Certificate (red) + BLS Provider Card (blue)',
  hsfa: 'Certificate (red, 2nd) + Heartsaver First Aid Card (yellow)',
};

export const isHsfaCourse = (c) =>
  /hsfa|heartsaver|heart\s*saver|first\s*aid/i.test(c || '');

// `123-BLS` / `123-HSFA` -> `123`
export function cleanBase(v) {
  return String(v || '').trim().replace(/-(BLS|HSFA)$/i, '');
}

export function deriveIds(base) {
  const b = cleanBase(base);
  if (!b) return { bls: '', hsfa: '' };
  return { bls: `${b}-BLS`, hsfa: `${b}-HSFA` };
}

// which certificate an ID belongs to ('' when it is a plain base id)
export function kindOfId(id) {
  const s = String(id || '').trim();
  if (/-HSFA$/i.test(s)) return 'hsfa';
  if (/-BLS$/i.test(s)) return 'bls';
  return '';
}

// { bls, hsfa } for a form object or a stored record.
export function resolveIds(record = {}) {
  const base = cleanBase(record.eCertificateID);
  const d = deriveIds(base);
  return {
    base, // plain "123" — yahi QR me aur print par jaata hai
    bls: String(record.eCertificateIDBls || '').trim() || d.bls,
    hsfa: String(record.eCertificateIDHsfa || '').trim() || d.hsfa,
  };
}

// The ID printed on EVERY page / carried by every QR is the plain base id.
export function idForPage(record = {}, pageKey = '') {
  return resolveIds(record).base;
}

// page number in the QR URL -> which certificate that scan must show.
export const PAGE_KIND_BY_NUM = { 1: 'bls', 2: 'hsfa', 3: 'bls', 4: 'hsfa' };
export const pageKindOf = (pageKey) => PAGE_ID_KIND[pageKey] || '';

function legacyCourses(record) {
  const name = String(record.courseName || '').trim();
  if (!name) return {};
  return isHsfaCourse(name)
    ? { red1: 'SHA HSFA CPR AED COURSE', red2: 'SHA BLS PROVIDER' }
    : { red1: 'SHA BLS PROVIDER', red2: 'SHA HSFA CPR AED COURSE' };
}

// { red1, red2, blue, yellow } for a form object or a stored record.
export function resolvePageCourses(record = {}) {
  const legacy = legacyCourses(record);
  const pick = (key, field) => {
    const v = record[field];
    return (typeof v === 'string' && v.trim()) ? v.trim()
      : (legacy[key] || PAGE_COURSE_DEFAULTS[key]);
  };
  return {
    red1: pick('red1', 'courseRed1'),
    red2: pick('red2', 'courseRed2'),
    blue: pick('blue', 'courseBlue'),
    yellow: pick('yellow', 'courseYellow'),
  };
}

const PAGE_KEYS_OK = (k) => ['red1', 'red2', 'blue', 'yellow'].includes(k);

// The course the VERIFY PAGE shows for a scanned page.
export function courseForPage(record = {}, pageKey = '') {
  if (!PAGE_KEYS_OK(pageKey)) return String(record.courseName || '').trim() || PAGE_COURSE_DEFAULTS.red1;
  const own = String(record[PAGE_COURSE_FIELD[pageKey]] || '').trim();
  if (own) return own;
  return resolvePageCourses(record)[pageKey];
}

// The course a scanned eCertificate ID stands for (bls -> red1, hsfa -> red2).
export function courseForId(record = {}, id = '') {
  const kind = kindOfId(id);
  if (!kind) return '';
  return courseForPage(record, kind === 'hsfa' ? 'red2' : 'red1');
}
