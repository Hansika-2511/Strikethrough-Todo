import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 3001;

/** @type {{ id: string; text: string; createdAt: string }[]} */
const todos = [];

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
  const item = {
    id: crypto.randomUUID(),
    text,
    createdAt: new Date().toISOString(),
  };
  todos.push(item);
  return res.status(201).json(item);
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
