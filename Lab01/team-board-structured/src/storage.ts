import { Task, TaskStatus } from "./types";

const STORAGE_KEY = "team_board_tasks_v1";

const VALID_STATUSES: TaskStatus[] = ["todo", "doing", "done"];

const DEFAULT_TASKS: Task[] = [
  {
    id: "seed-1",
    title: "Write PRD draft",
    assignee: "Lan",
    status: "todo",
    createdAt: new Date().toISOString(),
  },
];

export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_TASKS;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_TASKS;

    return parsed.filter(
      (item): item is Task =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as Task).id === "string" &&
        typeof (item as Task).title === "string" &&
        (item as Task).title.trim().length > 0 &&
        VALID_STATUSES.includes((item as Task).status) &&
        typeof (item as Task).createdAt === "string"
    );
  } catch {
    // Recover gracefully if localStorage contains corrupted JSON
    return DEFAULT_TASKS;
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore quota/storage errors in restricted environments
  }
}
