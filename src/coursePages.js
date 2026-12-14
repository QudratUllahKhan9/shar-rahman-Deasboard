// Per-page course titles — the single place that decides which course text
// lands on which of the 4 pages, AND which course the QR verification page
// shows for that page.
//
//   red1    page 1 · RED certificate    default: SHA BLS PROVIDER
//   red2    page 2 · RED certificate    default: SHA HSFA CPR AED COURSE
//   blue    page 3 · BLUE card          default: SHA BLS Provider
//   yellow  page 4 · YELLOW card        default: SHA HSFA CPR AED COURSE
//
// Every value is a free-text input in the form: edit one and ONLY that page
// changes. The colour / artwork of the page never changes with the text.

export const PAGE_COURSE_DEFAULTS = {
  red1: 'SHA BLS PROVIDER',
  red2: 'SHA HSFA CPR AED COURSE',
  blue: 'SHA BLS Provider',
  yellow: 'SHA HSFA CPR AED COURSE',
};

// form field name, human label, and the verify-page wording for each page.
export const PAGE_COURSES = [
  { key: 'red1',   field: 'courseRed1',   page: 'Page 1', design: 'Red certificate',      doc: 'Certificate', chip: '#d31027', tone: '#ffffff' },
  { key: 'red2',   field: 'courseRed2',   page: 'Page 2', design: 'Red certificate (2nd)', doc: 'Certificate (2)', chip: '#d31027', tone: '#ffffff' },
  { key: 'blue',   field: 'courseBlue',   page: 'Page 3', design: 'Blue BLS card',         doc: 'BLS Provider Card', chip: '#1b62a8', tone: '#ffffff' },
  { key: 'yellow', field: 'courseYellow', page: 'Page 4', design: 'Yellow HSFA card',      doc: 'Heartsaver First Aid Card', chip: '#ffd400', tone: '#4a3b00' },
];

export const PAGE_COURSE_FIELD = PAGE_COURSES.reduce((m, p) => {
  m[p.key] = p.field;
  return m;
}, {});

export const PAGE_DOC_LABEL = PAGE_COURSES.reduce((m, p) => {
  m[p.key] = p.doc;
  return m;
}, {});

export const isHsfaCourse = (c) =>
  /hsfa|heartsaver|heart\s*saver|first\s*aid/i.test(c || '');

// Legacy records carry only one `courseName`. Split it across the two red
// pages so old certificates still show a sensible pair.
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

// The course the VERIFY PAGE must show for a scanned page.
// Used by the QR verification screen — same fallback chain as the templates.
export function courseForPage(record = {}, pageKey = '') {
  if (!PAGE_KEYS_OK(pageKey)) return String(record.courseName || '').trim() || PAGE_COURSE_DEFAULTS.red1;
  const field = PAGE_COURSE_FIELD[pageKey];
  const own = String(record[field] || '').trim();
  if (own) return own;
  return resolvePageCourses(record)[pageKey];
}

function PAGE_KEYS_OK(k) {
  return ['red1', 'red2', 'blue', 'yellow'].includes(k);
}
