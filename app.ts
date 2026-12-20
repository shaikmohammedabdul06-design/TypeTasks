// UI layer: all task data operations are delegated to the typed model.
import type { Task, TaskStatus } from "./model.js";
import {
  addTask, advanceTask, countByStatus, deleteTask, filterByStatus, seedNextId,
} from "./model.js";

const STORAGE_KEY = "typetasks.tasks";
const STATUSES: TaskStatus[] = ["todo", "in-progress", "done"];
type TaskFilter = "all" | TaskStatus;

function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw !== null) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as Task[];
    }
  } catch {
    // Fall back to starter tasks if storage is unavailable or malformed.
  }
  return [
    { id: 1, title: "Sketch the Task model", status: "done" },
    { id: 2, title: "Connect the typed operations", status: "in-progress" },
    { id: 3, title: "Ship the TypeTasks app", status: "todo" },
  ];
}

let tasks: Task[] = loadTasks();
let activeFilter: TaskFilter = "all";
seedNextId(tasks);

const titleInput = document.getElementById("title") as HTMLInputElement;
const statusSelect = document.getElementById("status") as HTMLSelectElement;
const addButton = document.getElementById("add") as HTMLButtonElement;
const listElement = document.getElementById("list") as HTMLUListElement;
const filtersElement = document.getElementById("chips") as HTMLDivElement;
const summaryElement = document.getElementById("summary") as HTMLParagraphElement;

function saveTasks(): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function renderTask(task: Task): HTMLLIElement {
  const item = document.createElement("li");
  item.className = "task" + (task.status === "done" ? " is-done" : "");
  const taskTitle = document.createElement("span");
  taskTitle.className = "task-title";
  taskTitle.textContent = task.title;
  const badge = document.createElement("span");
  badge.className = "badge badge-" + task.status.replace("-", "");
  badge.textContent = task.status;

  const advanceButton = document.createElement("button");
  advanceButton.type = "button";
  advanceButton.className = "btn-ghost";
  advanceButton.textContent = task.status === "done" ? "✓ done" : "Advance →";
  advanceButton.disabled = task.status === "done";
  advanceButton.setAttribute("aria-label", "Advance " + task.title);
  advanceButton.addEventListener("click", () => {
    tasks = advanceTask(tasks, task.id);
    saveTasks();
    render();
  });

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "btn-del";
  deleteButton.textContent = "×";
  deleteButton.title = "Delete task";
  deleteButton.setAttribute("aria-label", "Delete " + task.title);
  deleteButton.addEventListener("click", () => {
    tasks = deleteTask(tasks, task.id);
    saveTasks();
    render();
  });
  item.append(taskTitle, badge, advanceButton, deleteButton);
  return item;
}

function renderFilters(): void {
  const filters: TaskFilter[] = ["all", ...STATUSES];
  filtersElement.replaceChildren();
  for (const filter of filters) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "chip" + (filter === activeFilter ? " on" : "");
    button.textContent = filter;
    button.setAttribute("aria-pressed", String(filter === activeFilter));
    button.addEventListener("click", () => {
      activeFilter = filter;
      render();
    });
    filtersElement.appendChild(button);
  }
}

function render(): void {
  const visibleTasks = activeFilter === "all" ? tasks : filterByStatus(tasks, activeFilter);
  listElement.replaceChildren();
  if (visibleTasks.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "empty";
    emptyItem.textContent = "Nothing in this view yet. Add a task to get started.";
    listElement.appendChild(emptyItem);
  } else {
    for (const task of visibleTasks) listElement.appendChild(renderTask(task));
  }
  summaryElement.textContent =
    String(countByStatus(tasks, "todo")) + " to do · " +
    String(countByStatus(tasks, "in-progress")) + " in progress · " +
    String(countByStatus(tasks, "done")) + " done";
  renderFilters();
}

function addCurrentTask(): void {
  const title = titleInput.value.trim();
  if (title.length === 0) {
    titleInput.focus();
    return;
  }
  tasks = addTask(tasks, title);
  const addedTask = tasks.at(-1);
  const selectedStatus = statusSelect.value as TaskStatus;
  if (addedTask !== undefined && selectedStatus !== "todo") {
    tasks = tasks.map((task) =>
      task.id === addedTask.id ? { ...task, status: selectedStatus } : task
    );
  }
  titleInput.value = "";
  activeFilter = "all";
  saveTasks();
  render();
  titleInput.focus();
}

addButton.addEventListener("click", addCurrentTask);
titleInput.addEventListener("keydown", (event: KeyboardEvent) => {
  if (event.key === "Enter") addCurrentTask();
});
render();
