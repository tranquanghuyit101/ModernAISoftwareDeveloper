// Vague prompt version: stored only in memory (lost on reload), no length limit, no assignee or created date
const tasks = [
  { id: 1, title: "Sample task", status: "todo" },
];

const form = document.getElementById("task-form");
const input = document.getElementById("task-input");

function render() {
  ["todo", "doing", "done"].forEach((col) => {
    const el = document.getElementById(`${col}-list`);
    el.innerHTML = "";
    tasks
      .filter((t) => t.status === col)
      .forEach((t) => {
        const card = document.createElement("div");
        card.className = "card";
        card.innerHTML = `<span>${t.title}</span> <button data-id="${t.id}">Next</button>`;
        card.querySelector("button").onclick = () => {
          t.status = t.status === "todo" ? "doing" : t.status === "doing" ? "done" : "todo";
          render();
        };
        el.appendChild(card);
      });
  });
}

form.onsubmit = (e) => {
  e.preventDefault();
  tasks.push({ id: Date.now(), title: input.value, status: "todo" });
  input.value = "";
  render();
};

render();
