// In-memory task store with seed data (Bug 5 fixed: no shared DEFAULT_TASK mutation)
let nextId = 1;
export const tasks = [];

export function createTask({ title, ownerId, tags }) {
  const task = {
    id: nextId++,
    title,
    ownerId,
    done: false,
    tags: [...(tags ?? [])],
  };
  tasks.push(task);
  return task;
}

export function reset() {
  tasks.length = 0;
  nextId = 1;
  const seed = [
    ["Write PRD draft", 1],
    ["Set up repo", 1],
    ["Design login page", 2],
    ["Buy snacks for meeting", 2],
    ["Review PR #3", 1],
    ["Deploy to Render", 3],
    ["write test plan", 3],
  ];
  for (const [title, ownerId] of seed) createTask({ title, ownerId });
}
reset();
