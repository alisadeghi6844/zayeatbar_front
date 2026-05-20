const IRAN_TIME_ZONE = 'Asia/Tehran';

function normalizeApiDateInput(value: string): string {
  const s = value.trim();
  if (!s) return s;

  // If backend sends "YYYY-MM-DD HH:mm:ss" treat it like ISO.
  const withT = s.includes(' ') && !s.includes('T') ? s.replace(' ', 'T') : s;

  // If backend sends ISO without timezone, it is effectively UTC in our API.
  const hasTimezone = /([zZ]|[+-]\d{2}:\d{2})$/.test(withT);
  const looksIsoWithoutTz = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,9})?)?$/.test(withT);

  if (!hasTimezone && looksIsoWithoutTz) return `${withT}Z`;
  return withT;
}

export function parseApiDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null;
  const d =
    value instanceof Date
      ? value
      : new Date(typeof value === 'string' ? normalizeApiDateInput(value) : value);
  if (Number.isNaN(d.getTime())) return null;
  return d;
}

export function formatFaDateInIran(
  value: string | Date | null | undefined,
  fallback = '—'
): string {
  const d = parseApiDate(value);
  if (!d) return fallback;
  return new Intl.DateTimeFormat('fa-IR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: IRAN_TIME_ZONE,
  }).format(d);
}

export function formatFaDateTimeInIran(
  value: string | Date | null | undefined,
  fallback = '—'
): string {
  const d = parseApiDate(value);
  if (!d) return fallback;
  return new Intl.DateTimeFormat('fa-IR', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: IRAN_TIME_ZONE,
  }).format(d);
}

export function formatFaMonthYearInIran(
  value: string | Date | null | undefined,
  fallback = '—'
): string {
  const d = parseApiDate(value);
  if (!d) return fallback;
  return formatFaPersianMonthYearInIran(d, fallback);
}

/** تاریخ تقویمی `YYYY-MM-DD` بدون جابه‌جایی روز ناشی از UTC */
export function parseCivilIsoDateLabel(label: string): Date | null {
  const trimmed = label.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) return null;
  return new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
}

function resolveChartDateInput(value: string | Date | null | undefined): Date | null {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return parseCivilIsoDateLabel(trimmed);
    const yearMonth = /^(\d{4})-(\d{2})$/.exec(trimmed);
    if (yearMonth) {
      const year = Number(yearMonth[1]);
      const month = Number(yearMonth[2]);
      if (Number.isFinite(year) && Number.isFinite(month)) {
        return new Date(Date.UTC(year, month - 1, 1, 12, 0, 0));
      }
    }
  }
  return parseApiDate(value);
}

/** برچسب محور X نمودار — شمسی `y/m/d`، بدون ساعت */
export function formatFaChartDateLabelInIran(
  value: string | Date | null | undefined,
  fallback = ''
): string {
  const d = resolveChartDateInput(value);
  if (!d) return fallback;

  try {
    return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      timeZone: IRAN_TIME_ZONE,
    }).format(d);
  } catch {
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      timeZone: IRAN_TIME_ZONE,
    }).format(d);
  }
}

/** برچسب ماه/سال شمسی برای نمودار سالانه — `y/m` */
export function formatFaChartYearMonthInIran(
  value: string | Date | null | undefined,
  fallback = ''
): string {
  const d = resolveChartDateInput(value);
  if (!d) return fallback;

  try {
    return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      year: 'numeric',
      month: '2-digit',
      timeZone: IRAN_TIME_ZONE,
    }).format(d);
  } catch {
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      timeZone: IRAN_TIME_ZONE,
    }).format(d);
  }
}

/** برچسب ماه سال شمسی برای `YYYY-MM` */
export function formatFaPersianMonthYearInIran(
  value: string | Date | null | undefined,
  fallback = '—'
): string {
  let d = parseApiDate(value);
  if (!d && typeof value === 'string') {
    const trimmed = value.trim();
    const match = /^(\d{4})-(\d{2})$/.exec(trimmed);
    if (match) {
      const year = Number(match[1]);
      const month = Number(match[2]);
      if (Number.isFinite(year) && Number.isFinite(month)) {
        d = new Date(Date.UTC(year, month - 1, 1, 12, 0, 0));
      }
    }
  }
  if (!d) return fallback;

  try {
    return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      year: 'numeric',
      month: 'long',
      timeZone: IRAN_TIME_ZONE,
    }).format(d);
  } catch {
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'long',
      timeZone: IRAN_TIME_ZONE,
    }).format(d);
  }
}
