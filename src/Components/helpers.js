// Parses a "YYYY-MM-DD" string as a LOCAL date (avoids timezone off-by-one bugs)
function parseLocalDate(iso) {
  if (!iso) return null;
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

// Age in full years, calculated from the birthday up to today
export function calcAge(birthday) {
  const b = parseLocalDate(birthday);
  if (!b) return null;
  const t = new Date();
  let age = t.getFullYear() - b.getFullYear();
  const monthDiff = t.getMonth() - b.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && t.getDate() < b.getDate())) age--;
  return age;
}

// Today as "YYYY-MM-DD" (local time) - used as the max for the birthday picker
export function todayISO() {
  const t = new Date();
  const mm = String(t.getMonth() + 1).padStart(2, '0');
  const dd = String(t.getDate()).padStart(2, '0');
  return `${t.getFullYear()}-${mm}-${dd}`;
}

// Roles offered at sign-up and log-in. [stored category value, label shown]
export function getRoleOptions(level) {
  if (level === 'Tertiary') {
    return [
      ['Student', 'Student'],
      ['Teacher', 'Professor'],
      ['College Dean', 'College Dean'],
      ['Student Organization Officer', 'Student Organization']
    ];
  }
  return [
    ['Student', 'Student'],
    ['Teacher', 'Teacher'],
    ['School Head', 'School Head'],
    ['Student Organization Officer', 'Student Organization']
  ];
}
