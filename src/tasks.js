export const FILTERS = {
  Todas: () => true,
  Pendientes: (task) => !task.completed,
  Completadas: (task) => task.completed,
};

export function toggleTask(tasks, id) {
  return tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task,
  );
}

export function renameTask(tasks, id, newName) {
  const name = newName.trim();
  if (!name) return tasks;
  return tasks.map((task) => task.id === id ? { ...task, name } : task);
}

export function isTaskList(data) {
  return Array.isArray(data) && data.every((task) =>
    typeof task?.id === "string" &&
    typeof task.name === "string" && task.name.trim().length > 0 &&
    typeof task.completed === "boolean",
  );
}
