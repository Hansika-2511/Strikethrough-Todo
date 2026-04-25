import { useEffect, useMemo, useRef, useState } from "react";
import {
  addDaysYMD,
  formatTime12,
  formatWeekdayDayMon,
  fromYMD,
  monthLabel,
  stripParts,
  toYMD,
  ymdRangeFrom,
} from "./lib/dates.js";

const API = "/api/todos";

const DEFAULT_CATEGORY = "Work";

/** Figma-mapped category tokens (Work purple, Personal teal, Health lime, Learning orange, Side Project pink) */
const CATEGORIES = [
  { id: "Work", label: "Work", legend: "Work", short: "Work", titleTone: "text-violet-300", chip: "bg-violet-500/20 text-violet-200 ring-1 ring-violet-500/30", border: "border-violet-500/40", fromTint: "from-violet-500/15", dot: "bg-violet-500", bar: "bg-violet-500" },
  { id: "Personal", label: "Personal", legend: "Personal", short: "Personal", titleTone: "text-emerald-300", chip: "bg-teal-500/20 text-teal-200 ring-1 ring-teal-500/30", border: "border-emerald-500/40", fromTint: "from-teal-500/15", dot: "bg-teal-500", bar: "bg-teal-500" },
  { id: "Health & Fitness", label: "Health & Fitness", legend: "Health", short: "Health", titleTone: "text-rose-300", chip: "bg-rose-500/20 text-rose-200 ring-1 ring-rose-500/30", border: "border-rose-400/40", fromTint: "from-rose-500/12", dot: "bg-rose-400", bar: "bg-rose-500" },
  { id: "Side Project", label: "Side Project", legend: "Side project", short: "Side project", titleTone: "text-amber-300", chip: "bg-amber-500/20 text-amber-200 ring-1 ring-amber-500/30", border: "border-amber-500/40", fromTint: "from-amber-500/12", dot: "bg-amber-500", bar: "bg-amber-500" },
  { id: "Learning", label: "Learning", legend: "Learning", short: "Learning", titleTone: "text-indigo-300", chip: "bg-indigo-500/20 text-indigo-200 ring-1 ring-indigo-500/30", border: "border-indigo-500/40", fromTint: "from-indigo-500/12", dot: "bg-indigo-500", bar: "bg-indigo-500" },
];

/** Pills order to match Figma (Work → Personal → Health → Side → Learning) */
const CATEGORY_QUICK_ADD_ORDER = ["Work", "Personal", "Health & Fitness", "Side Project", "Learning"];

function IconGrid({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

function IconList({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
      <path strokeLinecap="round" d="M5 6h.01M5 12h.01M5 18h.01" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 6h10M9 12h10M9 18h10" />
    </svg>
  );
}

function IconInfo({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <circle cx="12" cy="12" r="8.5" />
      <path strokeLinecap="round" d="M12 10.5V16M12 8h.01" />
    </svg>
  );
}

function IconArrowUp({ className }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
      <path d="M9.25 3.2a.75.75 0 0 1 1.5 0v10.1l2.2-2.2a.75.75 0 1 1 1.06 1.06l-3.5 3.5a.75.75 0 0 1-1.06 0l-3.5-3.5a.75.75 0 0 1 1.06-1.06l2.2 2.2V3.2Z" />
    </svg>
  );
}

function IconArrowDown({ className }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
      <path d="M9.25 5.1a.75.75 0 0 1 1.5 0v10.1l2.2-2.2a.75.75 0 0 1 1.06 1.06l-3.5 3.5a.75.75 0 0 1-1.06 0L6 14.05a.75.75 0 0 1 1.06-1.06l2.2 2.2V5.1Z" />
    </svg>
  );
}

function IconCalendarMini({ className }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
      <path
        fillRule="evenodd"
        d="M5.5 2a.75.75 0 0 0-1.5 0v1.25H2.5A1.5 1.5 0 0 0 1 4.75v9.5A1.5 1.5 0 0 0 2.5 15.75h15a1.5 1.5 0 0 0 1.5-1.5v-9.5A1.5 1.5 0 0 0 17.5 3.25H16V2a.75.75 0 0 0-1.5 0v1.25H5.5V2Zm-2 3.5V4.75A.25.25 0 0 1 3.5 4.5H16a.25.25 0 0 1 .25.25V5.5H3.5Zm-1.5 2h16v6.5a.25.25 0 0 1-.25.25H2.5a.25.25 0 0 1-.25-.25V7.5Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function IconPlus({ className }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
      <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
    </svg>
  );
}

function IconTrash({ className }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
      <path
        fillRule="evenodd"
        d="M8.75 1A2.25 2.25 0 0 0 6.5 3.25h-1A1.25 1.25 0 0 0 4.25 4.5V5H3.5a.75.75 0 0 0 0 1.5H4v9.5A2.5 2.5 0 0 0 6.5 18.5h7a2.5 2.5 0 0 0 2.5-2.5V6.5h.5a.75.75 0 0 0 0-1.5H15.5V4.5A1.25 1.25 0 0 0 14.25 3.25h-1A2.25 2.25 0 0 0 11 1h-2.25ZM8.75 2.5h2.5a.75.75 0 0 1 .75.75h-4a.75.75 0 0 1 .75-.75ZM6 5h8v9.5a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1V5Zm2.5 2.75a.75.75 0 0 0-1.5 0v4.5a.75.75 0 0 0 1.5 0v-4.5Zm3.5 0a.75.75 0 0 0-1.5 0v4.5a.75.75 0 0 0 1.5 0v-4.5Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function IconHome({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 10.5 6.75-5.5 6.75 5.5V20a.75.75 0 0 1-.75.75h-4.5v-6H10v6H5.25a.75.75 0 0 1-.75-.75v-9.5Z" />
    </svg>
  );
}

function IconCheck({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    </svg>
  );
}

function IconUser({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
      <path strokeLinecap="round" d="M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 20a7.5 7.5 0 0 1 15 0" />
    </svg>
  );
}

function IconMenu({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

function IconBell({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 17h5l-1.404-1.404A2 2 0 0 1 18 14.158V11a6.002 6.002 0 0 0-4-5.659V4a2 2 0 1 0-4 0v1.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 1 1-6 0v-1m6 0H9"
      />
    </svg>
  );
}

function IconChevronLeft({ className }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
      <path
        fillRule="evenodd"
        d="M11.78 3.22a.75.75 0 0 1 0 1.06L6.06 10l5.72 5.72a.75.75 0 1 1-1.06 1.06l-6.25-6.25a.75.75 0 0 1 0-1.06l6.25-6.25a.75.75 0 0 1 1.06 0Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function IconChevronRight({ className }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
      <path
        fillRule="evenodd"
        d="M8.22 3.22a.75.75 0 0 1 1.06 0l6.25 6.25a.75.75 0 0 1 0 1.06l-6.25 6.25a.75.75 0 1 1-1.06-1.06L13.94 10 8.22 4.28a.75.75 0 0 1 0-1.06Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function IconChevronDown({ className }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 10.94l3.71-3.71a.75.75 0 1 1 1.08 1.04l-4.25 4.25a.75.75 0 0 1-1.08 0L5.21 8.27a.75.75 0 0 1 .02-1.06Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function IconArrowRight({ className }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 10h12m0 0-4-4m4 4-4 4" />
    </svg>
  );
}

function getTodoDayKey(t) {
  return t.date || (t.createdAt && t.createdAt.slice(0, 10)) || "";
}

const LEGACY_CATEGORIES = new Set(["Mobile", "Wireframe", "Website", "General", "AI preparation", "Shopping", "Reaching out to Connection", "Health"]);

function norm(t) {
  const okP = t.priority === "low" || t.priority === "med" || t.priority === "high";
  let cat = t.category;
  if (!CATEGORIES.some((c) => c.id === cat) || (cat && LEGACY_CATEGORIES.has(cat))) {
    cat = DEFAULT_CATEGORY;
  }
  return {
    ...t,
    category: cat,
    completed: t.completed === true,
    priority: okP ? t.priority : "med",
    startTime: t.startTime ?? null,
    endTime: t.endTime ?? null,
  };
}

/** Consecutive days ending today with at least one completed task. */
function computeStreak(allTodos, todayYmd) {
  const doneDates = new Set();
  for (const raw of allTodos) {
    const t = norm(raw);
    if (!t.completed) continue;
    const d = getTodoDayKey(t);
    if (d) doneDates.add(d);
  }
  let streak = 0;
  let d = todayYmd;
  for (;;) {
    if (!doneDates.has(d)) break;
    streak += 1;
    d = addDaysYMD(d, -1);
  }
  return streak;
}

function computeBestStreak(allTodos) {
  const doneDates = new Set();
  for (const raw of allTodos) {
    const t = norm(raw);
    if (!t.completed) continue;
    const d = getTodoDayKey(t);
    if (d) doneDates.add(d);
  }
  if (doneDates.size === 0) return 0;
  const sorted = Array.from(doneDates).sort();
  let best = 0;
  for (const d of sorted) {
    if (doneDates.has(addDaysYMD(d, 1))) continue;
    let s = 0;
    let x = d;
    while (doneDates.has(x)) {
      s += 1;
      x = addDaysYMD(x, -1);
    }
    best = Math.max(best, s);
  }
  return best;
}

/** Sunday (0)–local week start for a Y-M-D string. */
function weekStartYMD(ymd) {
  const d = fromYMD(ymd);
  if (isNaN(d.getTime())) return ymd;
  const day = d.getDay();
  const t = new Date(d);
  t.setDate(t.getDate() - day);
  return toYMD(t);
}

function listTodosForYmd(/** @type {unknown[]} */ allTodos, ymd) {
  return allTodos.filter((t) => getTodoDayKey(norm(t)) === ymd).map(norm);
}

function mobileTaskSubline(t, todayYmd) {
  const dayKey = getTodoDayKey(t);
  if (t.startTime) {
    if (t.endTime) return `${formatTime12(t.startTime)} - ${formatTime12(t.endTime)}`;
    return formatTime12(t.startTime);
  }
  if (dayKey === todayYmd && t.priority === "high") return "Due today · High priority";
  if (dayKey === todayYmd) return "Due today";
  return "No due time";
}

function TaskRow({ t, onDelete, onToggleComplete, busy, togglingComplete, todayYmd }) {
  const dayKey = getTodoDayKey(t);
  const dueLineDesktop =
    t.startTime && t.endTime
      ? `${formatTime12(t.startTime)} - ${formatTime12(t.endTime)}`
      : t.startTime
        ? formatTime12(t.startTime)
        : dayKey && dayKey === todayYmd
          ? "Due today"
          : "All day";
  const cat = CATEGORIES.find((c) => c.id === t.category) || CATEGORIES[0];
  return (
    <li className="list-none">
      <div className="lg:hidden">
        <div
          className={[
            "flex items-start gap-3 rounded-2xl border border-zinc-800/90 bg-zinc-900/70 p-3.5 ring-1 ring-white/[0.04]",
            t.completed ? "opacity-95" : "",
          ].join(" ")}
        >
          <button
            type="button"
            onClick={() => onToggleComplete(t.id, !t.completed)}
            disabled={togglingComplete}
            className={[
              "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition disabled:cursor-wait",
              t.completed
                ? "border-amber-400 bg-amber-400 text-zinc-900"
                : "border-zinc-500 bg-transparent",
            ].join(" ")}
            aria-pressed={t.completed}
            aria-label={t.completed ? "Mark task incomplete" : "Mark task complete"}
          >
            {togglingComplete ? (
              <span className="h-2.5 w-2.5 animate-spin rounded-full border-2 border-amber-400 border-t-transparent" />
            ) : t.completed ? (
              <svg className="h-2.5 w-2.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 0 1 0 1.414l-7.25 7.25a1 1 0 0 1-1.414 0l-3-3a1 1 0 1 1 1.414-1.414l2.234 2.234L15.293 5.293a1 1 0 0 1 1.414 0Z"
                  clipRule="evenodd"
                />
              </svg>
            ) : null}
          </button>
          <div className="min-w-0 flex-1">
            <p
              className={[
                "text-[15px] font-semibold leading-snug",
                t.completed ? "text-zinc-500 line-through decoration-zinc-500" : "text-zinc-50",
              ].join(" ")}
            >
              {t.text}
            </p>
            <p className="mt-1 text-[11px] text-zinc-500">{mobileTaskSubline(t, todayYmd)}</p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1.5 self-start">
            <span className={`text-[10px] font-medium ${cat.titleTone || "text-zinc-400"}`}>{cat.short || cat.label}</span>
            <button
              type="button"
              onClick={() => onDelete(t.id)}
              disabled={busy}
              className="p-1 text-zinc-600 transition hover:text-rose-400 disabled:cursor-wait"
              aria-label={`Delete ${t.text}`}
            >
              {busy ? <span className="inline-block h-3 w-3 animate-spin rounded-full border border-rose-400 border-t-transparent" /> : <IconTrash className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      <div className="hidden lg:block">
        <div
          className={[
            "flex items-start gap-4 rounded-2xl border border-zinc-800/90 bg-zinc-900/50 p-4 ring-1 ring-white/[0.04]",
            t.completed ? "bg-zinc-900/30" : "",
          ].join(" ")}
        >
          <button
            type="button"
            onClick={() => onToggleComplete(t.id, !t.completed)}
            disabled={togglingComplete}
            className={[
              "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition disabled:cursor-wait",
              t.completed
                ? "border-violet-500 bg-violet-600 text-white"
                : "border-zinc-600 bg-zinc-900/60 hover:border-violet-500/50",
            ].join(" ")}
            aria-pressed={t.completed}
            aria-label={t.completed ? "Mark task incomplete" : "Mark task complete"}
          >
            {togglingComplete ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-violet-400 border-t-transparent" />
            ) : t.completed ? (
              <IconCheck className="h-4 w-4" strokeWidth={2.2} />
            ) : null}
          </button>
          <div className="min-w-0 flex-1">
            <p
              className={[
                "text-[15px] font-semibold leading-snug",
                t.completed ? "text-zinc-500 line-through decoration-zinc-500" : "text-zinc-100",
              ].join(" ")}
            >
              {t.text}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
              <span className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium ${cat.chip}`}>
                {cat.label}
              </span>
              <span className="text-zinc-500">{dueLineDesktop}</span>
            </div>
          </div>
          {t.completed && <span className="shrink-0 text-sm text-zinc-500">Done</span>}
          <button
            type="button"
            onClick={() => onDelete(t.id)}
            disabled={busy}
            className="shrink-0 self-center text-zinc-600 transition hover:text-rose-400 disabled:cursor-wait"
            aria-label={`Delete ${t.text}`}
          >
            {busy ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-rose-400 border-t-transparent" /> : <IconTrash className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </li>
  );
}

function TaskSkeleton() {
  return (
    <li className="flex gap-3" aria-hidden>
      <div className="w-9 shrink-0" />
      <div className="h-28 flex-1 animate-pulse rounded-2xl border border-zinc-800 bg-zinc-800/40" />
    </li>
  );
}

function MobileStreakCard({ current, best }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-amber-600/35 bg-amber-950/25 px-4 py-3">
      <div className="flex items-center gap-2.5">
        <span className="h-2 w-2 shrink-0 rounded-full bg-amber-400" aria-hidden />
        <span className="text-sm font-medium text-amber-200/95">{current}-day streak</span>
      </div>
      <div className="flex gap-5 text-right">
        <div>
          <p className="text-base font-bold tabular-nums text-zinc-100">{current}</p>
          <p className="text-[10px] text-zinc-500">Current</p>
        </div>
        <div>
          <p className="text-base font-bold tabular-nums text-zinc-100">{best}</p>
          <p className="text-[10px] text-zinc-500">Best</p>
        </div>
      </div>
    </div>
  );
}

function MobileCategoryGrid({ breakdown }) {
  return (
    <div className="min-w-0">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-zinc-100">By category</h3>
        <button
          type="button"
          className="text-xs font-semibold text-amber-400"
          onClick={() => document.getElementById("ongoing-tasks")?.scrollIntoView({ behavior: "smooth", block: "start" })}
        >
          See all
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2" aria-label="Tasks by category for this day">
        {CATEGORIES.map((c) => {
          const s = breakdown.get(c.id) || { done: 0, total: 0 };
          const pct = s.total > 0 ? Math.round((s.done / s.total) * 100) : 0;
          return (
            <div
              key={c.id}
              className={`rounded-2xl border ${c.border} bg-zinc-950/50 p-3 ring-1 ring-inset ring-white/[0.04]`}
            >
              <p className={`text-xs font-medium ${c.titleTone}`}>{c.label}</p>
              <p className="mt-1 text-[11px] text-zinc-500">
                {s.total} tasks · {s.done} done
              </p>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-zinc-800/90">
                <div className={`h-full rounded-full ${c.bar} transition-all duration-300`} style={{ width: `${s.total ? pct : 0}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function App() {
  const now0 = new Date();
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [error, setError] = useState(null);

  const [view, setView] = useState(() => ({
    y: now0.getFullYear(),
    m: now0.getMonth(),
  }));
  const [selectedDate, setSelectedDate] = useState(() => toYMD(now0));
  const [sheetOpen, setSheetOpen] = useState(false);
  const [formTitle, setFormTitle] = useState("");
  const [formStart, setFormStart] = useState("");
  const [formEnd, setFormEnd] = useState("");
  const [formCategory, setFormCategory] = useState(DEFAULT_CATEGORY);
  const [formPriority, setFormPriority] = useState(/** @type {"low"|"med"|"high"} */ ("med"));
  const [taskFilter, setTaskFilter] = useState(/** @type {"all" | "active" | "done"} */ ("all"));
  const [formDuePill, setFormDuePill] = useState(/** @type {"today" | "tomorrow" | "pick" | "none"} */ ("today"));
  const [formPickDate, setFormPickDate] = useState(() => toYMD(new Date()));
  const [quickDrawerIn, setQuickDrawerIn] = useState(false);

  const stripRef = useRef(null);
  const selectedPillRef = useRef(null);
  const formTitleInputRef = useRef(/** @type {HTMLInputElement | null} */ (null));
  const formTitleDesktopRef = useRef(/** @type {HTMLInputElement | null} */ (null));

  const label = useMemo(() => monthLabel(view.y, view.m, undefined), [view.y, view.m]);
  const todayYmd = toYMD(new Date());

  const dateStrip = useMemo(() => ymdRangeFrom(addDaysYMD(selectedDate, -3), 14), [selectedDate]);

  const dayTodos = useMemo(() => {
    return todos
      .filter((t) => getTodoDayKey(t) === selectedDate)
      .map(norm)
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        const ta = a.startTime || "99:99";
        const tb = b.startTime || "99:99";
        if (ta !== tb) return ta < tb ? -1 : 1;
        return a.createdAt < b.createdAt ? -1 : 1;
      });
  }, [todos, selectedDate]);

  const dayProgress = useMemo(() => {
    const total = dayTodos.length;
    if (total === 0) return { done: 0, total: 0, pct: 0 };
    const done = dayTodos.filter((t) => t.completed).length;
    return { done, total, pct: Math.round((done / total) * 100) };
  }, [dayTodos]);

  const habitStreak = useMemo(() => computeStreak(todos, todayYmd), [todos, todayYmd]);
  const bestStreak = useMemo(() => computeBestStreak(todos), [todos]);

  const todayDayTodos = useMemo(() => listTodosForYmd(todos, todayYmd), [todos, todayYmd]);
  const todayProgressStat = useMemo(() => {
    const total = todayDayTodos.length;
    if (total === 0) return { done: 0, total: 0, pct: 0 };
    const done = todayDayTodos.filter((t) => t.completed).length;
    return { done, total, pct: Math.round((done / total) * 100) };
  }, [todayDayTodos]);

  const dayCategoryBreakdown = useMemo(() => {
    const m = new Map();
    for (const c of CATEGORIES) m.set(c.id, { done: 0, total: 0 });
    for (const t of dayTodos) {
      const c = t.category || DEFAULT_CATEGORY;
      if (!m.has(c)) m.set(c, { done: 0, total: 0 });
      const s = m.get(c);
      s.total += 1;
      if (t.completed) s.done += 1;
    }
    return m;
  }, [dayTodos]);

  const visibleTodos = useMemo(() => {
    if (taskFilter === "all") return dayTodos;
    if (taskFilter === "active") return dayTodos.filter((t) => !t.completed);
    return dayTodos.filter((t) => t.completed);
  }, [dayTodos, taskFilter]);

  const stripDayMeta = useMemo(() => {
    const m = new Map();
    for (const ymd of dateStrip) {
      const list = listTodosForYmd(todos, ymd);
      const n = list.length;
      const done = list.filter((t) => t.completed).length;
      m.set(ymd, { n, done, allDone: n > 0 && done === n });
    }
    return m;
  }, [todos, dateStrip]);

  const weekDays = useMemo(() => {
    const start = fromYMD(weekStartYMD(todayYmd));
    if (isNaN(start.getTime())) return [];
    const out = [];
    for (let i = 0; i < 7; i += 1) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      const y = toYMD(d);
      const list = listTodosForYmd(todos, y);
      const hasDone = list.some((t) => t.completed);
      const letter = d.toLocaleDateString(undefined, { weekday: "narrow" });
      out.push({ ymd: y, label: letter, hasDone });
    }
    return out;
  }, [todos, todayYmd]);

  const headerOngoingLine = useMemo(() => {
    const d = fromYMD(selectedDate);
    if (isNaN(d.getTime())) return "";
    const a = d.toLocaleDateString(undefined, { weekday: "short" }).toUpperCase();
    const b = d.toLocaleDateString(undefined, { day: "numeric" });
    return `${a} ${b}`;
  }, [selectedDate]);

  const recentTodosQuickAdd = useMemo(() => {
    return [...todos]
      .map(norm)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
      .slice(0, 5);
  }, [todos]);

  const mobileSheetHeaderDate = useMemo(() => {
    if (formDuePill === "none") return "No date";
    const ymd =
      formDuePill === "tomorrow" ? addDaysYMD(todayYmd, 1) : formDuePill === "pick" ? formPickDate : todayYmd;
    return formatWeekdayDayMon(ymd);
  }, [formDuePill, formPickDate, todayYmd]);

  const dayTimeBand = useMemo(() => {
    const withS = dayTodos.filter((t) => t.startTime);
    if (withS.length === 0) return null;
    const times = withS.map((t) => t.startTime);
    const ends = dayTodos.map((t) => t.endTime).filter(Boolean);
    const startMin = times.slice().sort()[0];
    const endMax = ends.length ? ends.slice().sort().at(-1) : null;
    if (endMax) return `${formatTime12(/** @type {string} */ (startMin))} - ${formatTime12(endMax)}`;
    return formatTime12(/** @type {string} */ (startMin));
  }, [dayTodos]);

  useEffect(() => {
    let c = false;
    (async () => {
      try {
        const res = await fetch(API);
        if (!res.ok) {
          if (!c) setError("Could not load tasks. Is the API running?");
          return;
        }
        const data = await res.json();
        if (!c) {
          setTodos((data || []).map(norm));
          setError(null);
        }
      } catch {
        if (!c) setError("Could not load tasks. Is the API running?");
      } finally {
        if (!c) setLoading(false);
      }
    })();
    return () => {
      c = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedPillRef.current || !stripRef.current) return;
    selectedPillRef.current.scrollIntoView({
      inline: "center",
      block: "nearest",
      behavior: "smooth",
    });
  }, [selectedDate]);

  useEffect(() => {
    if (!sheetOpen) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [sheetOpen]);

  useEffect(() => {
    if (!sheetOpen) return;
    const t = setTimeout(() => {
      if (window.matchMedia("(min-width: 1024px)").matches) {
        formTitleDesktopRef.current?.focus();
      } else {
        formTitleInputRef.current?.focus();
      }
    }, 0);
    return () => clearTimeout(t);
  }, [sheetOpen]);

  useEffect(() => {
    if (!sheetOpen) {
      setQuickDrawerIn(false);
      return;
    }
    const id = requestAnimationFrame(() => setQuickDrawerIn(true));
    return () => cancelAnimationFrame(/** @type {number} */ (id));
  }, [sheetOpen]);

  useEffect(() => {
    if (!sheetOpen) return;
    function onKey(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        if (!saving) {
          setSheetOpen(false);
          setQuickDrawerIn(false);
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheetOpen, saving]);

  function selectDay(ymd) {
    if (!ymd) return;
    setSelectedDate(ymd);
    const d = fromYMD(ymd);
    if (!isNaN(d.getTime())) {
      setView({ y: d.getFullYear(), m: d.getMonth() });
    }
  }
  function goToday() {
    const n = new Date();
    setView({ y: n.getFullYear(), m: n.getMonth() });
    setSelectedDate(toYMD(n));
  }
  function openQuickAdd(ymd) {
    if (!ymd) return;
    selectDay(ymd);
    setFormPickDate(ymd);
    if (ymd === todayYmd) setFormDuePill("today");
    else if (ymd === addDaysYMD(todayYmd, 1)) setFormDuePill("tomorrow");
    else setFormDuePill("pick");
    setSheetOpen(true);
  }
  function prevMonth() {
    setView((v) => (v.m === 0 ? { y: v.y - 1, m: 11 } : { y: v.y, m: v.m - 1 }));
  }
  function nextMonth() {
    setView((v) => (v.m === 11 ? { y: v.y + 1, m: 0 } : { y: v.y, m: v.m + 1 }));
  }

  function closeAddSheet() {
    if (saving) return;
    setSheetOpen(false);
    setQuickDrawerIn(false);
  }

  /**
   * @param {{ source: "mobile" | "desktop" }} opts
   */
  async function performAdd(opts) {
    const title = formTitle.trim();
    if (!title) return;
    setSaving(true);
    setError(null);
    try {
      const body = {
        text: title,
        category: formCategory,
        priority: formPriority,
      };
      if (formDuePill === "none") {
        /* omit date — server default today */
      } else if (formDuePill === "tomorrow") {
        body.date = addDaysYMD(todayYmd, 1);
      } else if (formDuePill === "pick") {
        body.date = formPickDate;
      } else {
        body.date = todayYmd;
      }
      if (opts.source === "mobile") {
        if (formStart) body.startTime = formStart;
        if (formEnd) body.endTime = formEnd;
      }
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const b = await res.json().catch(() => ({}));
        throw new Error(b.error || "Could not add task");
      }
      const item = norm(await res.json());
      setTodos((p) => [...p, item]);
      setFormTitle("");
      setFormStart("");
      setFormEnd("");
      setFormCategory(DEFAULT_CATEGORY);
      setFormPriority("med");
      setFormDuePill("today");
      setFormPickDate(todayYmd);
      setSheetOpen(false);
      setQuickDrawerIn(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add task");
    } finally {
      setSaving(false);
    }
  }

  function submitAddMobile(e) {
    e.preventDefault();
    performAdd({ source: "mobile" });
  }

  function submitAddDesktop(e) {
    e.preventDefault();
    performAdd({ source: "desktop" });
  }

  async function handleDelete(id) {
    setError(null);
    setDeletingId(id);
    const res = await fetch(`${API}/${id}`, { method: "DELETE" });
    setDeletingId(null);
    if (!res.ok) {
      setError("Could not delete task");
      return;
    }
    setTodos((p) => p.filter((t) => t.id !== id));
  }

  async function handleToggleComplete(id, completed) {
    setError(null);
    setTogglingId(id);
    try {
      const res = await fetch(`${API}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed }),
      });
      if (!res.ok) {
        const b = await res.json().catch(() => ({}));
        setError(b.error || "Could not update task");
        return;
      }
      const item = norm(await res.json());
      setTodos((p) => p.map((t) => (t.id === id ? item : t)));
    } catch {
      setError("Could not update task");
    } finally {
      setTogglingId(null);
    }
  }

  const progressLabel =
    selectedDate === todayYmd
      ? "Today's progress"
      : "This day";

  return (
    <div className="min-h-dvh bg-black font-sans text-zinc-100 lg:bg-[#0d0d0d]">
      {/* Figma: left nav — desktop */}
      <aside
        className="fixed left-0 top-0 z-30 hidden h-full w-[4.5rem] flex-col items-center border-r border-zinc-800/60 bg-[#0a0a0a] py-5 lg:flex"
        aria-label="Main"
      >
        <div className="mb-1 flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-600 text-sm font-bold text-white shadow-lg shadow-violet-900/30">
          S
        </div>
        <nav className="mt-6 flex flex-1 flex-col items-center gap-2 text-zinc-500" aria-label="App navigation">
          <span
            className="flex h-10 w-10 items-center justify-center rounded-xl text-violet-400 ring-1 ring-violet-500/35"
            title="Dashboard"
            aria-current="page"
          >
            <IconGrid className="h-5 w-5" />
          </span>
        </nav>
        <div
          className="mb-1 flex h-9 w-9 items-center justify-center rounded-full border border-violet-500/25 bg-violet-600/20 text-xs font-bold text-violet-200"
          title="User"
        >
          AK
        </div>
      </aside>

      <div className="lg:pl-[4.5rem]">
        {/* Full-width main (calendar + progress span entire content area above the split) */}
        <div className="mx-auto w-full max-w-[1600px] px-3 pt-4 sm:px-4 sm:pt-5 lg:px-8 lg:pt-6">
            {/* Mobile title — Figma will replace later */}
            <div className="mb-3 flex items-start justify-between gap-3 sm:mb-4 lg:hidden">
              <div>
                <p className="text-sm text-zinc-400">
                  Hello <span aria-hidden>👋</span>
                </p>
                <h1 className="mt-1 text-xl font-bold leading-tight sm:text-2xl">Strikethrough</h1>
                <p className="mt-0.5 text-sm text-zinc-500 sm:text-base">Manage your daily tasks</p>
              </div>
              <button
                type="button"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900/60 text-zinc-400"
                aria-label="Notifications (demo)"
              >
                <IconBell className="h-5 w-5" />
              </button>
            </div>

            {/* Figma: desktop header row */}
            <div className="mb-2 hidden items-start justify-between gap-4 lg:flex">
              <h1 className="text-2xl font-bold leading-tight text-white sm:text-3xl">
                Hello <span aria-hidden>👋</span> Manage Your Daily Task
              </h1>
              <div className="flex shrink-0 items-center gap-2">
                <p className="rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200">
                  {habitStreak} day streak
                </p>
                <button
                  type="button"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800/80 bg-zinc-900/50 text-zinc-400"
                  aria-label="Notifications (demo)"
                >
                  <IconBell className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Month + Today + Quick add — Figma: mobile "Today" gold right; desktop inline */}
            <div className="mb-3 flex flex-col gap-3 sm:mb-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex w-full min-w-0 items-center justify-between gap-2 lg:max-w-none">
                <div className="flex min-w-0 flex-1 items-center gap-1 sm:max-w-md">
                  <button type="button" onClick={prevMonth} className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-800/80" aria-label="Previous month">
                    <IconChevronLeft className="h-5 w-5" />
                  </button>
                  <h2 className="min-w-0 flex-1 text-left text-base font-bold text-zinc-100 sm:min-w-[8rem] sm:text-lg lg:text-violet-200">
                    {label}
                  </h2>
                  <button type="button" onClick={nextMonth} className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-800/80" aria-label="Next month">
                    <IconChevronRight className="h-5 w-5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={goToday}
                  className="shrink-0 text-sm font-semibold text-amber-400 max-lg:px-0 lg:ml-1 lg:rounded-lg lg:border lg:border-zinc-800 lg:bg-zinc-900/50 lg:px-3 lg:py-1.5 lg:text-xs lg:font-semibold lg:text-zinc-300 lg:hover:bg-zinc-800/80"
                >
                  Today
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFormDuePill("today");
                  setFormPickDate(todayYmd);
                  setSheetOpen(true);
                }}
                className="hidden w-full min-w-0 items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-900/20 transition hover:bg-violet-500 sm:w-auto lg:inline-flex"
              >
                <IconPlus className="h-5 w-5" />
                Quick add
              </button>
            </div>

          {/* Date strip (full width of main) */}
          <div className="mb-4 flex w-full min-w-0 flex-col gap-3 sm:mb-5 lg:mb-5">
            <div
              ref={stripRef}
              className="no-scrollbar flex w-full min-w-0 min-h-[5.5rem] flex-1 items-center justify-start gap-1.5 overflow-x-auto py-1 sm:min-h-0 sm:gap-2 lg:min-h-0"
              style={{ WebkitOverflowScrolling: "touch" }}
            >
              {dateStrip.map((ymd) => {
                const { weekdayShort, dayNum } = stripParts(ymd);
                const sel = ymd === selectedDate;
                const isToday = ymd === todayYmd;
                const meta = stripDayMeta.get(ymd) || { n: 0, done: 0, allDone: false };
                return (
                  <div key={ymd} className="flex shrink-0 flex-col items-center gap-1">
                    <button
                      type="button"
                      ref={sel ? selectedPillRef : undefined}
                      onClick={() => selectDay(ymd)}
                      className={[
                        "flex min-w-[3.1rem] flex-col items-center rounded-2xl px-2.5 py-1.5 text-[11px] font-medium transition sm:min-w-[3.4rem] sm:py-2",
                        "max-lg:min-h-[4.5rem] max-lg:justify-center max-lg:rounded-3xl max-lg:px-3.5",
                        "lg:rounded-xl",
                        sel
                          ? "max-lg:bg-amber-400 max-lg:text-zinc-900 max-lg:shadow-md max-lg:shadow-amber-500/20 max-lg:ring-0 bg-cream-400 text-zinc-900 shadow-lg shadow-cream-400/10 lg:min-h-0 lg:bg-violet-600 lg:text-white lg:shadow-violet-900/20"
                          : isToday
                            ? "bg-cream-400/10 text-cream-400 ring-1 ring-cream-400/30 max-lg:bg-zinc-900/50 max-lg:text-zinc-300 max-lg:ring-zinc-700 lg:ring-violet-500/40"
                            : "bg-zinc-900/60 text-zinc-400 ring-1 ring-zinc-800 hover:bg-zinc-800/80 lg:bg-zinc-900/40",
                        sel ? "lg:ring-2 lg:ring-violet-500/50" : "",
                      ].join(" ")}
                    >
                      <span
                        className={[
                          "text-[9px] uppercase sm:text-[10px]",
                          sel
                            ? "text-zinc-800 max-lg:text-zinc-800 lg:text-violet-100/90"
                            : isToday
                              ? "text-cream-500 max-lg:text-zinc-500 lg:text-violet-300/80"
                              : "text-zinc-500",
                        ].join(" ")}
                      >
                        {weekdayShort}
                      </span>
                      <span
                        className={[
                          "text-sm font-bold tabular-nums sm:text-base",
                          sel ? "text-zinc-900 max-lg:text-zinc-900 lg:text-white" : "",
                        ].join(" ")}
                      >
                        {dayNum}
                      </span>
                    </button>
                    <div className="flex min-h-5 items-center justify-center max-lg:min-h-5">
                      <div className="lg:hidden">
                        {sel ? (
                          <span className="h-1.5 w-1.5 rounded-full bg-zinc-900" aria-hidden title="Selected day" />
                        ) : (
                          <button
                            type="button"
                            onClick={() => openQuickAdd(ymd)}
                            className="inline-flex h-5 w-5 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-800/80 hover:text-amber-400"
                            aria-label={`Add task for ${weekdayShort} ${dayNum}`}
                          >
                            <IconPlus className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      <div className="hidden h-4 items-center justify-center lg:flex">
                        {sel ? (
                          <span className="h-1.5 w-1.5 rounded-full bg-white ring-1 ring-violet-300/30" aria-hidden title="Selected day" />
                        ) : (
                          meta.n > 0 && (
                            <span
                              className={meta.allDone ? "h-1.5 w-1.5 rounded-full bg-violet-500" : "h-1.5 w-1.5 rounded-full bg-zinc-500"}
                              title={meta.n ? `${meta.done}/${meta.n} done` : ""}
                            />
                          )
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="w-full min-w-0 space-y-3 max-lg:shrink-0 lg:hidden">
              <div className="space-y-2">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-sm text-zinc-400">{progressLabel}</p>
                  <p className="text-sm font-semibold tabular-nums text-amber-400">{dayProgress.pct}% done</p>
                </div>
                <div
                  className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800"
                  role="progressbar"
                  aria-valuenow={dayProgress.done}
                  aria-valuemin={0}
                  aria-valuemax={Math.max(1, dayProgress.total)}
                >
                  <div
                    className="h-full rounded-full bg-amber-400 transition-[width] duration-300"
                    style={{ width: `${dayProgress.total ? dayProgress.pct : 0}%` }}
                  />
                </div>
              </div>
              <MobileStreakCard current={habitStreak} best={bestStreak} />
              <MobileCategoryGrid breakdown={dayCategoryBreakdown} />
            </div>
          </div>

          {/* Figma: today / selected day progress + category legend (desktop) */}
          {dayProgress.total > 0 && (
            <div className="mb-5 hidden space-y-3 border-b border-zinc-800/60 pb-5 lg:block">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm text-zinc-400">
                  {progressLabel} <span className="text-zinc-600">—</span>{" "}
                  <span className="font-medium text-zinc-200">
                    {dayProgress.done} of {dayProgress.total} tasks done
                  </span>
                </p>
                <p className="text-sm font-semibold text-violet-400 tabular-nums">{dayProgress.pct}%</p>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800" role="progressbar" aria-valuenow={dayProgress.done} aria-valuemin={0} aria-valuemax={dayProgress.total}>
                <div className="h-full rounded-full bg-violet-500 transition-[width] duration-300" style={{ width: `${dayProgress.pct}%` }} />
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-zinc-500">
                {CATEGORIES.map((c) => {
                  const s = dayCategoryBreakdown.get(c.id) || { done: 0, total: 0 };
                  if (s.total === 0) return null;
                  return (
                    <span key={c.id} className="inline-flex items-center gap-1.5">
                      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${c.bar}`} />
                      <span>
                        {c.legend}: {s.done}/{s.total}
                      </span>
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Task list (left) + stats sidebar (right) — only below the full-width header/calendar/progress */}
          <div className="mt-0 w-full lg:mt-2 lg:flex lg:min-h-0 lg:items-start lg:gap-6 lg:pt-1 xl:gap-8">
            <div className="min-w-0 w-full flex-1 pb-28 sm:pb-24 lg:min-w-0 lg:pb-6">
          <div className="min-w-0">
            <div className="space-y-4 lg:space-y-5">
              <section id="ongoing-tasks">
                <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-zinc-100 max-lg:font-bold max-lg:text-zinc-50 lg:text-[11px] lg:font-semibold lg:uppercase lg:tracking-wide lg:text-zinc-500 lg:tracking-wider">
                      <span className="lg:hidden">Ongoing</span>
                      <span className="hidden lg:inline">
                        Ongoing <span className="text-zinc-600">·</span> {headerOngoingLine}
                      </span>
                    </h3>
                    <p className="mt-0.5 text-xs text-zinc-500 lg:hidden">{headerOngoingLine}</p>
                    {dayTimeBand && <p className="mt-0.5 text-xs text-zinc-500 lg:hidden">{dayTimeBand}</p>}
                  </div>
                  <p
                    className="text-xs font-medium tabular-nums text-amber-200/90 lg:hidden"
                    title="Consecutive days (through today) with at least one task marked done"
                  >
                    {habitStreak > 0 ? `${habitStreak}-day streak 🔥` : "0-day streak"}
                  </p>
                </div>

                <div className="mb-3 flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter tasks">
                  {[
                    { id: "all", label: "All" },
                    { id: "active", label: "Active" },
                    { id: "done", label: "Done" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={taskFilter === tab.id}
                      onClick={() => setTaskFilter(tab.id)}
                      className={[
                        "rounded-full px-3 py-1.5 text-xs font-semibold transition lg:rounded-lg",
                        taskFilter === tab.id
                          ? "bg-amber-400 text-zinc-900 shadow-sm max-lg:shadow-amber-500/20 lg:bg-violet-600 lg:text-white lg:shadow-md lg:shadow-violet-900/20"
                          : "border border-zinc-700/80 bg-zinc-900/40 text-zinc-400 hover:border-zinc-600 lg:border-zinc-800 lg:bg-transparent",
                      ].join(" ")}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {error && (
                  <div
                    className="mb-3 flex items-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-950/40 px-3 py-2 text-sm text-rose-100"
                    role="alert"
                  >
                    {error}
                  </div>
                )}

                {selectedDate === todayYmd && dayTodos.length > 0 && (
                  <div className="mb-3 flex items-center gap-2 text-[11px] text-zinc-500">
                    <div className="h-1.5 w-1.5 rounded-full border border-white/60 bg-cream-400" />
                    <div className="h-px flex-1 bg-zinc-700" />
                    <span>Now</span>
                    <div className="h-px flex-1 bg-zinc-700" />
                  </div>
                )}

                <ul className="space-y-3 sm:space-y-4" aria-label="Tasks for selected day">
                  {loading && (
                    <>
                      <TaskSkeleton />
                      <TaskSkeleton />
                    </>
                  )}
                  {!loading && dayTodos.length === 0 && (
                    <li className="rounded-3xl border border-dashed border-zinc-700/80 py-10 text-center text-sm text-zinc-500">
                      No tasks for this day. Tap + to add.
                    </li>
                  )}
                  {!loading && dayTodos.length > 0 && visibleTodos.length === 0 && (
                    <li className="rounded-2xl border border-zinc-800/80 py-8 text-center text-sm text-zinc-500">
                      {taskFilter === "active" && "No active tasks for this day."}
                      {taskFilter === "done" && "No completed tasks for this day."}
                    </li>
                  )}
                  {!loading &&
                    visibleTodos.map((t) => (
                      <TaskRow
                        key={t.id}
                        t={t}
                        onDelete={handleDelete}
                        onToggleComplete={handleToggleComplete}
                        busy={deletingId === t.id}
                        togglingComplete={togglingId === t.id}
                        todayYmd={todayYmd}
                      />
                    ))}
                </ul>
              </section>
            </div>
          </div>
        </div>

          {/* Figma: right column — category stats, weekly streak, quick add (desktop) */}
          <aside
            className="hidden w-full max-w-sm shrink-0 self-stretch border-l border-zinc-800/50 bg-[#0a0a0a] px-5 pt-0 pb-6 lg:sticky lg:top-6 lg:block lg:max-h-[min(100vh-3rem,56rem)] lg:overflow-y-auto xl:max-w-md"
            aria-label="Stats and quick add"
          >
            <h3 className="text-sm font-semibold text-zinc-200">By category</h3>
            <div className="mt-3 space-y-3">
              {CATEGORIES.map((c) => {
                const s = dayCategoryBreakdown.get(c.id) || { done: 0, total: 0 };
                const pct = s.total > 0 ? Math.round((s.done / s.total) * 100) : 0;
                return (
                  <div key={c.id}>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-zinc-400">{c.label}</span>
                      <span className="shrink-0 text-[11px] tabular-nums text-zinc-500">
                        {s.total ? `${s.done}/${s.total} done` : "—"}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-zinc-800/80">
                      <div className={`h-full rounded-full ${c.bar} transition-all duration-300`} style={{ width: `${s.total ? pct : 0}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>

            <h3 className="mt-8 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Weekly streak</h3>
            <div className="mt-2 flex justify-between gap-0.5">
              {weekDays.map((d) => (
                <div key={d.ymd} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
                  <div
                    className={[
                      "h-8 w-full max-w-[2.25rem] rounded-md",
                      d.hasDone ? "bg-violet-600 shadow-inner shadow-violet-900/40" : "bg-violet-600/20",
                    ].join(" ")}
                    title={d.ymd}
                  />
                  <span className="w-full truncate text-center text-[9px] font-medium text-zinc-500">{d.label}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[10px] text-zinc-500">
              <div>
                <p className="text-base font-bold tabular-nums text-zinc-100">{habitStreak}</p>
                <p>Current</p>
              </div>
              <div>
                <p className="text-base font-bold tabular-nums text-zinc-100">{bestStreak}</p>
                <p>Best</p>
              </div>
              <div>
                <p className="text-base font-bold tabular-nums text-violet-400">{todayProgressStat.pct !== undefined ? `${todayProgressStat.pct}%` : "—"}</p>
                <p>Today</p>
              </div>
            </div>
          </aside>
        </div>
        </div>
      </div>

      {/* Mobile bottom bar + FAB (5 tabs: Home, Tasks, FAB, Profile, Menu) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 flex justify-center px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 lg:hidden">
        <div className="relative flex w-full max-w-md items-end justify-between rounded-[1.6rem] border border-zinc-800/80 bg-zinc-950/95 px-1 pb-1.5 pt-2.5 shadow-2xl shadow-black/50 backdrop-blur-md">
          <div className="flex w-[20%] flex-col items-center gap-0.5 py-0.5 text-amber-400" aria-current="page">
            <IconHome className="h-6 w-6" />
            <span className="text-[9px] font-medium">Home</span>
          </div>
          <div className="flex w-[20%] flex-col items-center gap-0.5 py-0.5 text-zinc-500">
            <IconCheck className="h-6 w-6" />
            <span className="text-[9px] font-medium">Tasks</span>
          </div>
          <div className="w-[20%] flex min-h-8 justify-center" aria-hidden />
          <div className="flex w-[20%] flex-col items-center gap-0.5 py-0.5 text-zinc-500">
            <IconUser className="h-6 w-6" />
            <span className="text-[9px] font-medium">Profile</span>
          </div>
          <div className="flex w-[20%] flex-col items-center gap-0.5 py-0.5 text-zinc-500">
            <IconMenu className="h-6 w-6" />
            <span className="text-[9px] font-medium">Menu</span>
          </div>
        </div>
        <div className="pointer-events-none absolute bottom-[calc(0.5rem+env(safe-area-inset-bottom))] left-1/2 flex w-full max-w-md -translate-x-1/2 justify-center">
          <button
            type="button"
            onClick={() => {
              const y = selectedDate;
              setFormPickDate(y);
              if (y === todayYmd) setFormDuePill("today");
              else if (y === addDaysYMD(todayYmd, 1)) setFormDuePill("tomorrow");
              else setFormDuePill("pick");
              setSheetOpen(true);
            }}
            className="pointer-events-auto flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full border border-cream-500/20 bg-cream-400 text-zinc-900 shadow-xl shadow-cream-500/20 transition active:scale-95"
            aria-label="Add task"
          >
            <IconPlus className="h-7 w-7" />
          </button>
        </div>
      </div>

      {/* Quick add: mobile = bottom sheet; desktop = slide-over from right */}
      {sheetOpen && (
        <div className="fixed inset-0 z-[200]">
          <button
            type="button"
            className="absolute inset-0 bg-black/70 backdrop-blur-sm lg:bg-black/50"
            aria-label="Close"
            onClick={closeAddSheet}
          />

          <div className="absolute inset-x-0 bottom-0 z-[201] max-h-[92dvh] overflow-y-auto rounded-t-3xl border border-zinc-800/50 bg-[#1b1b1e] p-6 pb-8 shadow-2xl sm:left-1/2 sm:w-full sm:max-w-lg sm:-translate-x-1/2 lg:hidden">
            <div className="mx-auto mb-5 h-1 w-10 shrink-0 rounded-full bg-zinc-600" aria-hidden />
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-bold tracking-tight text-white">New task</h2>
              <p className="max-w-[50%] shrink-0 text-right text-xs text-zinc-500">{mobileSheetHeaderDate}</p>
            </div>
            <form onSubmit={submitAddMobile} className="mt-6 space-y-6">
              <div>
                <label htmlFor="f-title" className="sr-only">
                  Task title
                </label>
                <input
                  ref={formTitleInputRef}
                  id="f-title"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full rounded-xl border border-amber-400/60 bg-[#141414] px-4 py-3.5 text-[15px] text-white outline-none transition placeholder:text-zinc-600 focus:border-amber-400 focus:ring-1 focus:ring-amber-400/25"
                  placeholder="What needs to be done?"
                  maxLength={500}
                  required
                  autoComplete="off"
                />
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Category</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {CATEGORY_QUICK_ADD_ORDER.map((id) => {
                    const c = CATEGORIES.find((x) => x.id === id);
                    if (!c) return null;
                    const sel = formCategory === c.id;
                    const label = c.id === "Health & Fitness" ? "Health" : c.short;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setFormCategory(c.id)}
                        className={[
                          "inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition",
                          sel
                            ? "border-amber-500/50 bg-zinc-800/90 text-zinc-100"
                            : "border-zinc-700/80 bg-zinc-900/40 text-zinc-400 hover:border-zinc-600",
                        ].join(" ")}
                      >
                        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${c.dot}`} />
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-amber-400/45 bg-zinc-900/20 p-3">
                  <p className="text-[10px] text-zinc-500">Due date</p>
                  <div className="relative mt-1">
                    <select
                      id="f-due-m"
                      value={formDuePill}
                      onChange={(e) =>
                        setFormDuePill(/** @type {"today" | "tomorrow" | "pick" | "none"} */ (e.target.value))
                      }
                      className="w-full cursor-pointer appearance-none bg-transparent py-0.5 pr-7 text-left text-sm font-medium text-amber-400 outline-none"
                    >
                      <option value="today" className="bg-zinc-900">
                        Today
                      </option>
                      <option value="tomorrow" className="bg-zinc-900">
                        Tomorrow
                      </option>
                      <option value="pick" className="bg-zinc-900">
                        Pick a date
                      </option>
                      <option value="none" className="bg-zinc-900">
                        No date
                      </option>
                    </select>
                    <IconChevronDown className="pointer-events-none absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-500/90" />
                  </div>
                </div>
                <div className="rounded-xl border border-rose-500/50 bg-zinc-900/20 p-3">
                  <p className="text-[10px] text-zinc-500">Priority</p>
                  <div className="relative mt-1">
                    <select
                      id="f-pri-m"
                      value={formPriority}
                      onChange={(e) => setFormPriority(/** @type {"low"|"med"|"high"} */ (e.target.value))}
                      className={[
                        "w-full cursor-pointer appearance-none bg-transparent py-0.5 pr-7 text-left text-sm font-medium outline-none",
                        formPriority === "high"
                          ? "text-rose-400"
                          : formPriority === "low"
                            ? "text-violet-300"
                            : "text-amber-200",
                      ].join(" ")}
                    >
                      <option value="low" className="bg-zinc-900 text-violet-200">
                        Low
                      </option>
                      <option value="med" className="bg-zinc-900 text-amber-200">
                        Medium
                      </option>
                      <option value="high" className="bg-zinc-900 text-rose-300">
                        High
                      </option>
                    </select>
                    <IconChevronDown className="pointer-events-none absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 text-rose-400/80" />
                  </div>
                </div>
              </div>

              {formDuePill === "pick" && (
                <div>
                  <label htmlFor="f-pick-m" className="text-[10px] text-zinc-500">
                    Choose date
                  </label>
                  <input
                    id="f-pick-m"
                    type="date"
                    value={formPickDate}
                    onChange={(e) => setFormPickDate(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-zinc-700/80 bg-zinc-900/50 px-3 py-2.5 text-sm text-zinc-200 [color-scheme:dark]"
                  />
                </div>
              )}

              {recentTodosQuickAdd.length > 0 && (
                <div>
                  <p className="text-xs text-zinc-500">Tap to repeat a recent task</p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {recentTodosQuickAdd.map((t) => {
                      const c = CATEGORIES.find((x) => x.id === t.category) || CATEGORIES[0];
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setFormTitle(t.text);
                            setFormCategory(t.category);
                            setFormPriority(t.priority);
                          }}
                          className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-zinc-700/80 bg-zinc-900/70 px-3 py-1.5 text-left text-xs text-zinc-200 transition hover:bg-zinc-800/80"
                        >
                          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${c.bar}`} />
                          <span className="truncate">{t.text}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-3 pt-1">
                <button
                  type="submit"
                  disabled={saving || !formTitle.trim()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-600/80 py-3.5 text-sm font-bold text-white transition hover:bg-zinc-800/30 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Adding…" : "Add task"}
                  <IconArrowRight className="h-4 w-4 opacity-90" />
                </button>
                <p className="text-center text-[11px] leading-relaxed text-zinc-600">
                  <span className="text-zinc-500">Keyboard </span>
                  <span className="font-medium text-zinc-400">Done</span>
                  <span> → adds task</span>
                  <span className="mx-1.5 inline-block text-zinc-700">·</span>
                  <span className="text-zinc-500">Swipe down </span>
                  <span> → close</span>
                </p>
              </div>
            </form>
          </div>

          <aside
            className={[
              "absolute right-0 top-0 z-[201] hidden h-full w-full max-w-md flex-col border-l border-zinc-800/90 bg-[#121212] shadow-2xl transition-transform duration-300 ease-out lg:flex",
              quickDrawerIn ? "translate-x-0" : "translate-x-full",
            ].join(" ")}
            aria-label="Quick add task"
          >
            <form
              id="quick-add-desktop-form"
              onSubmit={submitAddDesktop}
              className="flex h-full min-h-0 min-w-0 max-w-md flex-1 flex-col"
            >
              <div className="shrink-0 border-b border-zinc-800/80 p-4 pt-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Quick add</p>
                <div className="mt-2 flex items-center gap-2">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-400 text-zinc-900 shadow-inner">
                    <IconPlus className="h-5 w-5" />
                  </span>
                  <input
                    ref={formTitleDesktopRef}
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="What needs to be done?"
                    className="min-w-0 flex-1 rounded-lg border border-zinc-700/80 bg-zinc-900/50 px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-violet-500/50 focus:outline-none"
                    maxLength={500}
                    required
                    autoComplete="off"
                    aria-label="Task title"
                  />
                </div>
              </div>

              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-wide text-zinc-500">Category</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {CATEGORY_QUICK_ADD_ORDER.map((id) => {
                      const c = CATEGORIES.find((x) => x.id === id);
                      if (!c) return null;
                      const sel = formCategory === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setFormCategory(c.id)}
                          className={[
                            "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition",
                            sel
                              ? "border-amber-400/80 bg-zinc-800/60 text-zinc-100"
                              : "border-zinc-700/80 bg-zinc-900/40 text-zinc-400 hover:border-zinc-600",
                          ].join(" ")}
                        >
                          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${c.bar}`} />
                          {c.short}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-medium uppercase tracking-wide text-zinc-500">Priority</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setFormPriority("high")}
                      className={[
                        "inline-flex items-center gap-1.5 rounded-lg border border-rose-500/80 px-2.5 py-1.5 text-xs font-medium text-rose-400 transition",
                        formPriority === "high" ? "ring-2 ring-white/20" : "opacity-80 hover:opacity-100",
                      ].join(" ")}
                    >
                      <IconArrowUp className="h-3.5 w-3.5" />
                      High
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormPriority("med")}
                      className={[
                        "inline-flex items-center gap-1.5 rounded-lg border border-amber-400/80 px-2.5 py-1.5 text-xs font-medium text-amber-200 transition",
                        formPriority === "med" ? "ring-2 ring-white/20" : "opacity-80 hover:opacity-100",
                      ].join(" ")}
                    >
                      <span className="h-0.5 w-3.5 rounded-full bg-amber-400" />
                      Medium
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormPriority("low")}
                      className={[
                        "inline-flex items-center gap-1.5 rounded-lg border border-violet-500/70 px-2.5 py-1.5 text-xs font-medium text-violet-300 transition",
                        formPriority === "low" ? "ring-2 ring-white/20" : "opacity-80 hover:opacity-100",
                      ].join(" ")}
                    >
                      <IconArrowDown className="h-3.5 w-3.5" />
                      Low
                    </button>
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-medium uppercase tracking-wide text-zinc-500">Due date</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setFormDuePill("today")}
                      className={[
                        "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium",
                        formDuePill === "today" ? "border-amber-400/80 text-zinc-100" : "border-zinc-700 text-zinc-500",
                      ].join(" ")}
                    >
                      <IconCalendarMini className="h-3.5 w-3.5" />
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormDuePill("tomorrow")}
                      className={[
                        "inline-flex items-center rounded-lg border px-2.5 py-1.5 text-xs font-medium",
                        formDuePill === "tomorrow" ? "border-amber-400/80 text-zinc-100" : "border-zinc-700 text-zinc-500",
                      ].join(" ")}
                    >
                      Tomorrow
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormDuePill("pick")}
                      className={[
                        "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium",
                        formDuePill === "pick" ? "border-amber-400/80 text-zinc-100" : "border-zinc-700 text-zinc-500",
                      ].join(" ")}
                    >
                      <IconCalendarMini className="h-3.5 w-3.5" />
                      Pick date
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormDuePill("none")}
                      className={[
                        "inline-flex items-center rounded-lg border px-2.5 py-1.5 text-xs font-medium",
                        formDuePill === "none" ? "border-amber-400/80 text-zinc-100" : "border-zinc-700 text-zinc-500",
                      ].join(" ")}
                    >
                      No date
                    </button>
                  </div>
                  {formDuePill === "pick" && (
                    <input
                      type="date"
                      value={formPickDate}
                      onChange={(e) => setFormPickDate(e.target.value)}
                      className="mt-2 w-full max-w-xs rounded-lg border border-zinc-700 bg-zinc-900/50 px-2 py-1.5 text-sm text-zinc-200"
                    />
                  )}
                </div>

                {recentTodosQuickAdd.length > 0 && (
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Recent — quick repeat</p>
                    <ul className="mt-2 space-y-1.5">
                      {recentTodosQuickAdd.map((t) => {
                        const c = CATEGORIES.find((x) => x.id === t.category) || CATEGORIES[0];
                        return (
                          <li key={t.id}>
                            <button
                              type="button"
                              onClick={() => {
                                setFormTitle(t.text);
                                setFormCategory(t.category);
                                setFormPriority(t.priority);
                              }}
                              className="flex w-full items-center justify-between gap-2 rounded-lg border border-zinc-800/80 bg-zinc-900/30 px-2.5 py-2 text-left text-xs text-zinc-200 transition hover:bg-zinc-800/50"
                            >
                              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${c.bar}`} />
                              <span className="min-w-0 flex-1 truncate font-medium">{t.text}</span>
                              <span className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] ${c.chip}`}>{c.short}</span>
                              <span className="shrink-0 text-[10px] text-zinc-500 tabular-nums">
                                {t.startTime ? formatTime12(t.startTime) : "Anytime"}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>

              <div className="shrink-0 border-t border-zinc-800/80 p-3">
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={closeAddSheet}
                    className="rounded-lg border border-zinc-500/60 px-4 py-2 text-sm font-medium text-zinc-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving || !formTitle.trim()}
                    className="rounded-lg border border-zinc-600/80 bg-zinc-900 px-4 py-2 text-sm font-semibold text-zinc-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? "Adding…" : "Add task"}
                  </button>
                </div>
              </div>
            </form>
          </aside>
        </div>
      )}
    </div>
  );
}
