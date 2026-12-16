import test from "node:test";
import assert from "node:assert/strict";
import { FILTERS, isTaskList, renameTask, toggleTask } from "../src/tasks.js";

const sample = [
  { id: "a", name: "Compilar", completed: false },
  { id: "b", name: "Probar", completed: true },
];

test("Completar y reabrir una tarea cambia su filtro y conserva las demás", () => {
  const updated = toggleTask(sample, "a");
  assert.equal(updated.filter(FILTERS.Pendientes).length, 0);
  assert.equal(updated.filter(FILTERS.Completadas).length, 2);
  assert.equal(updated[1], sample[1]);
  assert.equal(sample[0].completed, false);
  assert.deepEqual(toggleTask(updated, "a"), sample);
});

test("Renombrar conserva el estado y rechaza nombres vacíos", () => {
  const updated = renameTask(sample, "b", "  Verificar el despliegue  ");
  assert.deepEqual(updated[1], { ...sample[1], name: "Verificar el despliegue" });
  assert.equal(renameTask(updated, "b", "   "), updated);
});

test("Los datos locales aceptan una lista vacía y rechazan entradas dañadas", () => {
  assert.equal(isTaskList(sample), true);
  assert.equal(isTaskList([]), true);
  assert.equal(isTaskList([null]), false);
  assert.equal(isTaskList([{ ...sample[0], completed: "false" }]), false);
});
