let nextId = 1;
export function seedNextId(tasks) {
    nextId = tasks.reduce((max, task) => Math.max(max, task.id), 0) + 1;
}
export function addTask(tasks, title) {
    const task = { id: nextId++, title, status: "todo" };
    return [...tasks, task];
}
export function advanceTask(tasks, id) {
    const next = { todo: "in-progress", "in-progress": "done", done: "done" };
    return tasks.map((task) => task.id === id ? { ...task, status: next[task.status] } : task);
}
export function completeTask(tasks, id) {
    return tasks.map((task) => task.id === id ? { ...task, status: "done" } : task);
}
export function deleteTask(tasks, id) {
    return tasks.filter((task) => task.id !== id);
}
export function filterByStatus(tasks, status) {
    return tasks.filter((task) => task.status === status);
}
export function countByStatus(tasks, status) {
    return filterByStatus(tasks, status).length;
}
