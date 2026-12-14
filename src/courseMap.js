// Single source of truth for the two SHA course names and how they map onto
// the four pages of the bundle PDF.
//
//   page 1  red certificate   -> the course you selected (BLS for a BLS record)
//   page 2  red certificate   -> the other course (HSFA CPR AED)
//   page 3  blue card         -> SHA BLS PROVIDER            (always)
//   page 4  yellow card       -> SHA HSFA CPR AED COURSE     (always)
//
// Change a string here and every template, preview and PDF follows.
export const COURSE_BLS = 'SHA BLS PROVIDER';
export const COURSE_HSFA = 'SHA HSFA CPR AED COURSE';

export const isHsfaCourse = (c) =>
  /hsfa|heartsaver|heart\s*saver|first\s*aid/i.test(c || '');

// Returns one of the two canonical names (or the user's own free-text course
// when it is neither of them).
export function normalizeCourse(courseName) {
  const name = (courseName || '').trim();
  if (!name) return COURSE_BLS;
  if (isHsfaCourse(name)) return COURSE_HSFA;
  if (/bls|basic\s*life\s*support/i.test(name)) return COURSE_BLS;
  return name;
}

// The "second" red certificate always carries the opposite course.
export function otherCourseOf(courseName) {
  return isHsfaCourse(courseName) ? COURSE_BLS : COURSE_HSFA;
}
