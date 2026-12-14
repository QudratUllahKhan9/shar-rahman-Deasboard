// Per-page course titles — the single place that decides which course text
// lands on which of the 4 pages of the bundle.
//
//   red1    page 1 · RED certificate    default: SHA BLS PROVIDER
//   red2    page 2 · RED certificate    default: SHA HSFA CPR AED COURSE
//   blue    page 3 · BLUE card          default: BLS Provider
//   yellow  page 4 · YELLOW card        default: Hearts Savor First Aid
//
// Every value is a free-text input in the form: edit one and ONLY that page
// changes. The colour / artwork of the page never changes with the text.

export const PAGE_COURSE_DEFAULTS = {
  red1: 'SHA BLS PROVIDER',
  red2: 'SHA HSFA CPR AED COURSE',
  blue: 'BLS Provider',
  yellow: 'Hearts Savor First Aid',
};

// Field name on the form object + what the input represents.
export const PAGE_COURSES = [
  { key: 'red1',   field: 'courseRed1',   page: 'Page 1', design: 'Red certificate',        chip: '#d31027', tone: '#ffffff' },
  { key: 'red2',   field: 'courseRed2',   page: 'Page 2', design: 'Red certificate (2nd)',   chip: '#d31027', tone: '#ffffff' },
  { key: 'blue',   field: 'courseBlue',   page: 'Page 3', design: 'Blue BLS card',          chip: '#1b62a8', tone: '#ffffff' },
  { key: 'yellow', field: 'courseYellow', page: 'Page 4', design: 'Yellow HSFA card',       chip: '#ffd400', tone: '#4a3b00' },
];

export const isHsfaCourse = (c) =>
  /hsfa|heartsaver|heart\s*saver|first\s*aid/i.test(c || '');

// Legacy single-course records: split the one name across the two red pages.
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
