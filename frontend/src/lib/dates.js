/** @param {Date} d */
export function toYMD(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Local calendar date; invalid strings yield Invalid Date. */
export function fromYMD(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return new Date(NaN);
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  return new Date(y, mo, d);
}

export function isValidYMD(s) {
  if (typeof s !== "string") return false;
  const d = fromYMD(s.trim());
  return !isNaN(d.getTime()) && toYMD(d) === s.trim();
}

/** @param {string} ymd */
export function formatDDMMYYYY(ymd) {
  const d = fromYMD(ymd);
  if (isNaN(d.getTime())) return ymd;
  const day = String(d.getDate()).padStart(2, "0");
  const mo = String(d.getMonth() + 1).padStart(2, "0");
  const y = d.getFullYear();
  return `${day}/${mo}/${y}`;
}

/** e.g. "Sat, 25 Apr" for headers */
export function formatWeekdayDayMon(ymd) {
  const d = fromYMD(ymd);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
}

/** Padded cells: string YYYY-MM-DD or `null` for padding. */
export function buildMonthGrid(year, month0) {
  const firstDow = new Date(year, month0, 1).getDay();
  const daysInMonth = new Date(year, month0 + 1, 0).getDate();
  const out = [];
  for (let i = 0; i < firstDow; i++) out.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    out.push(toYMD(new Date(year, month0, d)));
  }
  while (out.length < 42) out.push(null);
  return out;
}

export function monthLabel(year, month0, locale) {
  return new Date(year, month0, 1).toLocaleString(locale, {
    month: "long",
    year: "numeric",
  });
}

/** Weekday labels starting Sunday. */
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export { WEEKDAYS };

/** @param {string} ymd @param {number} deltaDays */
export function addDaysYMD(ymd, deltaDays) {
  const d = fromYMD(ymd);
  if (isNaN(d.getTime())) return ymd;
  d.setDate(d.getDate() + deltaDays);
  return toYMD(d);
}

/** Inclusive range of `count` days starting at `ymd`. */
export function ymdRangeFrom(ymd, count) {
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push(addDaysYMD(ymd, i));
  }
  return out;
}

/**
 * @param {string} hhmm
 * @returns {string} e.g. "10:00 AM"
 */
export function formatTime12(hhmm) {
  if (!hhmm || typeof hhmm !== "string") return "";
  const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(hhmm.trim());
  if (!m) return hhmm;
  const h = Number(m[1]);
  const min = m[2];
  const d = new Date(2000, 0, 1, h, Number(min), 0, 0);
  return d.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

/**
 * @param {string} ymd
 * @returns {{ weekdayShort: string; dayNum: string }}
 */
export function stripParts(ymd) {
  const d = fromYMD(ymd);
  if (isNaN(d.getTime())) {
    return { weekdayShort: "—", dayNum: "?" };
  }
  return {
    weekdayShort: d.toLocaleDateString(undefined, { weekday: "short" }),
    dayNum: String(d.getDate()),
  };
}
