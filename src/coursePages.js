// TWO plain eCertificate IDs per person — har certificate ka APNA number.
//
//   90901  ->  page 1 red certificate (SHA BLS PROVIDER)        + page 3 blue BLS card
//   90902  ->  page 2 red certificate (SHA HSFA CPR AED COURSE) + page 4 yellow card
//
// Koi "-BLS" / "-HSFA" suffix nahi, koi "&c=2" parameter nahi. Har certificate —
// chahe bilkul same dikhe — apna agla number leta hai, isliye har ek ka apna URL:
//
//   .../VerifyECertifictae?id=90901
//   .../VerifyECertifictae?id=90902

export const PAGE_COURSE_DEFAULTS = {
  red1: 'SHA BLS PROVIDER',
  red2: 'SHA HSFA CPR AED COURSE',
  blue: 'SHA BLS Provider',
  yellow: 'SHA HSFA CPR AED COURSE',
};

// page -> which ID it prints (id1 = pehla certificate, id2 = doosra certificate)
export const PAGE_COURSES = [
  { key: 'red1',   field: 'courseRed1',   page: 'Page 1', design: 'Red certificate',       doc: 'Certificate',               idKind: 'id1', chip: '#d31027', tone: '#ffffff' },
  { key: 'red2',   field: 'courseRed2',   page: 'Page 2', design: 'Red certificate (2nd)', doc: 'Certificate (2)',           idKind: 'id2', chip: '#d31027', tone: '#ffffff' },
  { key: 'blue',   field: 'courseBlue',   page: 'Page 3', design: 'Blue BLS card',         doc: 'BLS Provider Card',         idKind: 'id1', chip: '#1b62a8', tone: '#ffffff' },
  { key: 'yellow', field: 'courseYellow', page: 'Page 4', design: 'Yellow HSFA card',      doc: 'Heartsaver First Aid Card', idKind: 'id2', chip: '#ffd400', tone: '#4a3b00' },
];

export const PAGE_COURSE_FIELD = PAGE_COURSES.reduce((m, p) => { m[p.key] = p.field; return m; }, {});
export const PAGE_DOC_LABEL = PAGE_COURSES.reduce((m, p) => { m[p.key] = p.doc; return m; }, {});
export const PAGE_ID_KIND = PAGE_COURSES.reduce((m, p) => { m[p.key] = p.idKind; return m; }, {});

export const ID_FIELD = { id1: 'eCertificateID', id2: 'eCertificateID2' };
export const ID_LABEL = { id1: 'ID 1 · BLS', id2: 'ID 2 · HSFA' };
export const ID_DOC_LABEL = {
  id1: 'Certificate (red) + BLS Provider Card (blue)',
  id2: 'Certificate (red, 2nd) + Heartsaver First Aid Card (yellow)',
};

export const isHsfaCourse = (c) =>
  /hsfa|heartsaver|heart\s*saver|first\s*aid/i.test(c || '');

// purane records me pada hua "-BLS" / "-HSFA" hata deta hai
export function cleanBase(v) {
  return String(v || '').trim().replace(/-(BLS|HSFA)$/i, '');
}

// ek person ke do numbers
export function resolveIds(record = {}) {
  const id1 = cleanBase(record.eCertificateID);
  const id2 = cleanBase(record.eCertificateID2) || id1; // legacy: sirf ek ID wala record
  return { id1, id2 };
}

// page jo number print karta hai / QR me daalta hai
export function idForPage(record = {}, pageKey = '') {
  const ids = resolveIds(record);
  return PAGE_ID_KIND[pageKey] === 'id2' ? ids.id2 : ids.id1;
}

// form me ID 1 likhte hi ID 2 ka suggestion (90901 -> 90902)
export function nextIdHint(v) {
  const s = cleanBase(v);
  if (!/^\d+$/.test(s)) return '';
  return String(Number(s) + 1);
}

// which certificate an ID belongs to ('id1' | 'id2')
export function kindOfId(record = {}, raw = '') {
  const ids = resolveIds(record);
  const id = cleanBase(raw);
  if (id && ids.id2 && id === ids.id2 && ids.id2 !== ids.id1) return 'id2';
  return 'id1';
}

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

const PAGE_KEYS_OK = (k) => PAGE_COURSES.some((p) => p.key === k);

// The course the VERIFY PAGE shows for a scanned page.
export function courseForPage(record = {}, pageKey = '') {
  if (!PAGE_KEYS_OK(pageKey)) return String(record.courseName || '').trim() || PAGE_COURSE_DEFAULTS.red1;
  const own = String(record[PAGE_COURSE_FIELD[pageKey]] || '').trim();
  if (own) return own;
  return resolvePageCourses(record)[pageKey];
}
