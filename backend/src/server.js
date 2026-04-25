import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 3001;

/**
 * @type {{
 *   id: string;
 *   text: string;
 *   date: string;
 *   startTime: string | null;
 *   endTime: string | null;
 *   category: string;
 *   priority: "low" | "med" | "high";
 *   completed: boolean;
 *   createdAt: string;
 * }[]}
 */
const todos = [];

function isValidYMD(s) {
  if (typeof s !== "string") return false;
  const t = s.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) return false;
  const d = new Date(t + "T12:00:00");
  return !isNaN(d.getTime());
}

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function normTime(s) {
  if (s == null || s === "") return null;
  if (typeof s !== "string") return null;
  const t = s.trim();
  if (!t) return null;
  return TIME_RE.test(t) ? t : null;
}

function todayLocalYMD() {
  const n = new Date();
  const y = n.getFullYear();
  const m = String(n.getMonth() + 1).padStart(2, "0");
  const day = String(n.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const CATEGORIES = new Set([
  "Work",
  "Personal",
  "Health & Fitness",
  "Side Project",
  "Learning",
]);
const PRIORITIES = new Set(["low", "med", "high"]);

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || true,
  })
);
app.use(express.json());

app.get("/api/todos", (_req, res) => {
  res.json(todos);
});

app.post("/api/todos", (req, res) => {
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  if (!text) {
    return res.status(400).json({ error: "text is required" });
  }
  const raw = req.body?.date;
  let dateStr;
  if (raw !== undefined && raw !== null && String(raw).trim() !== "") {
    if (typeof raw !== "string" || !isValidYMD(raw)) {
      return res.status(400).json({ error: "date must be YYYY-MM-DD" });
    }
    dateStr = raw.trim();
  } else {
    dateStr = todayLocalYMD();
  }

  const st = normTime(req.body?.startTime);
  const et = normTime(req.body?.endTime);
  if (req.body?.startTime && !st) {
    return res.status(400).json({ error: "startTime must be HH:MM" });
  }
  if (req.body?.endTime && !et) {
    return res.status(400).json({ error: "endTime must be HH:MM" });
  }

  let category = "Work";
  if (req.body?.category != null && String(req.body.category).trim()) {
    const c = String(req.body.category).trim();
    if (!CATEGORIES.has(c)) {
      return res.status(400).json({ error: "invalid category" });
    }
    category = c;
  }

  let priority = "med";
  if (req.body?.priority != null && String(req.body.priority).trim()) {
    const p = String(req.body.priority).trim();
    if (!PRIORITIES.has(p)) {
      return res.status(400).json({ error: "invalid priority" });
    }
    priority = p;
  }

  const item = {
    id: crypto.randomUUID(),
    text,
    date: dateStr,
    startTime: st,
    endTime: et,
    category,
    priority,
    completed: false,
    createdAt: new Date().toISOString(),
  };
  todos.push(item);
  return res.status(201).json(item);
});

app.patch("/api/todos/:id", (req, res) => {
  const idx = todos.findIndex((t) => t.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: "not found" });
  }
  if (req.body == null || typeof req.body !== "object") {
    return res.status(400).json({ error: "body required" });
  }
  if (typeof req.body.completed !== "boolean") {
    return res.status(400).json({ error: "completed must be boolean" });
  }
  todos[idx] = { ...todos[idx], completed: req.body.completed };
  return res.json(todos[idx]);
});

app.delete("/api/todos/:id", (req, res) => {
  const idx = todos.findIndex((t) => t.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: "not found" });
  }
  const [removed] = todos.splice(idx, 1);
  return res.json(removed);
});

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
