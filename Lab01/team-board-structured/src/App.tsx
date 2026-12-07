import { FormEvent, useEffect, useState } from "react";
import { loadTasks, saveTasks } from "./storage";
import { COLUMNS, MAX_TITLE_LENGTH, Task, TaskStatus } from "./types";

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [title, setTitle] = useState("");
  const [assignee, setAssignee] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  function handleAdd(e: FormEvent) {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedAssignee = assignee.trim();

    if (!trimmedTitle) {
      setError("Title is required.");
      return;
    }
    if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      setError(`Title must be at most ${MAX_TITLE_LENGTH} characters.`);
      return;
    }

    const newTask: Task = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: trimmedTitle,
      assignee: trimmedAssignee || undefined,
      status: "todo",
      createdAt: new Date().toISOString(),
    };

    setTasks((prev) => [newTask, ...prev]);
    setTitle("");
    setAssignee("");
    setError(null);
  }

  function moveTask(id: string, nextStatus: TaskStatus) {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, status: nextStatus } : task))
    );
  }

  function deleteTask(id: string) {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>Team Board</h1>
          <p className="hint">Structured Prompt Edition · Saved in localStorage</p>
        </div>
      </header>

      <form className="task-form" onSubmit={handleAdd} noValidate>
        <div className="field">
          <label htmlFor="task-title">Task title *</label>
          <input
            id="task-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g., Write PRD draft"
          />
          <span className="hint">
            {title.trim().length}/{MAX_TITLE_LENGTH} characters
          </span>
        </div>

        <div className="field">
          <label htmlFor="task-assignee">Assignee (optional)</label>
          <input
            id="task-assignee"
            type="text"
            value={assignee}
            onChange={(e) => setAssignee(e.target.value)}
            placeholder="e.g., Lan"
          />
        </div>

        <button type="submit" className="primary">
          Add Task
        </button>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </form>

      <main className="board">
        {COLUMNS.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.key);
          return (
            <section key={col.key} className="column" aria-label={col.label}>
              <h2>
                <span>{col.label}</span>
                <span>{colTasks.length}</span>
              </h2>
              {colTasks.map((task) => (
                <article key={task.id} className="card">
                  <p className="card-title">{task.title}</p>
                  <p className="card-meta">
                    {task.assignee ? `Assignee: ${task.assignee} · ` : "Unassigned · "}
                    {new Date(task.createdAt).toLocaleDateString()}
                  </p>
                  <div className="card-actions">
                    {COLUMNS.filter((c) => c.key !== task.status).map((target) => (
                      <button
                        key={target.key}
                        type="button"
                        onClick={() => moveTask(task.id, target.key)}
                      >
                        Move to {target.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="danger"
                      onClick={() => deleteTask(task.id)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </section>
          );
        })}
      </main>
    </div>
  );
}
