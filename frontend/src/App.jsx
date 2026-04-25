import { useEffect, useState } from "react";

const API = "/api/todos";

export default function App() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(API);
        if (!res.ok) {
          if (!cancelled) {
            setError("Could not load tasks. Is the API running?");
          }
          return;
        }
        const data = await res.json();
        if (!cancelled) {
          setTodos(data);
          setError(null);
        }
      } catch {
        if (!cancelled) {
          setError("Could not load tasks. Is the API running?");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Could not add task");
      }
      const item = await res.json();
      setTodos((prev) => [...prev, item]);
      setText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add task");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    setError(null);
    const res = await fetch(`${API}/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setError("Could not delete task");
      return;
    }
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  return (
    <div className="min-h-dvh bg-gradient-to-b from-slate-50 to-slate-200/80 text-slate-800 dark:from-slate-950 dark:to-slate-900 dark:text-slate-100">
      <div className="mx-auto max-w-lg px-4 py-10 sm:py-16">
        <header className="mb-8 text-center sm:mb-10">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-violet-600 dark:text-violet-400">
            Full stack
          </p>
          <h1 className="mt-1 font-sans text-3xl font-semibold tracking-tight sm:text-4xl">
            Strikethrough
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Add tasks. Cross them off when you ship.
          </p>
        </header>

        <form
          onSubmit={handleAdd}
          className="mb-6 flex flex-col gap-2 sm:flex-row"
        >
          <label className="sr-only" htmlFor="todo-input">
            New task
          </label>
          <input
            id="todo-input"
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="What do you need to do?"
            className="min-h-12 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-base shadow-sm outline-none ring-violet-500/30 placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 dark:border-slate-700 dark:bg-slate-900 dark:placeholder:text-slate-500"
            disabled={saving}
            maxLength={500}
            autoComplete="off"
          />
          <button
            type="submit"
            disabled={saving || !text.trim()}
            className="min-h-12 rounded-xl bg-violet-600 px-5 font-medium text-white shadow-sm transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Adding…" : "Add"}
          </button>
        </form>

        {error && (
          <div
            className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/50 dark:text-rose-200"
            role="alert"
          >
            {error}
          </div>
        )}

        <ul className="space-y-2" aria-label="Task list">
          {loading && (
            <li className="rounded-xl border border-slate-200/80 bg-white/80 px-4 py-8 text-center text-slate-500 dark:border-slate-800 dark:bg-slate-900/50">
              Loading…
            </li>
          )}
          {!loading && todos.length === 0 && (
            <li className="rounded-xl border border-dashed border-slate-300 bg-white/50 px-4 py-10 text-center text-slate-500 dark:border-slate-700 dark:bg-slate-900/30">
              No tasks yet. Add one above.
            </li>
          )}
          {!loading &&
            todos.map((t) => (
              <li
                key={t.id}
                className="group flex items-stretch gap-2 rounded-xl border border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/80"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3">
                  <span
                    className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-violet-500"
                    aria-hidden
                  />
                  <span className="break-words text-left text-base leading-snug">
                    {t.text}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(t.id)}
                  className="shrink-0 rounded-r-xl border-l border-slate-200 bg-slate-50 px-4 text-sm font-medium text-rose-600 transition hover:bg-rose-50 dark:border-slate-800 dark:bg-slate-900 dark:text-rose-400 dark:hover:bg-rose-950/50"
                >
                  Delete
                </button>
              </li>
            ))}
        </ul>
      </div>
    </div>
  );
}
