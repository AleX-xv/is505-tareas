import test from "node:test";
import assert from "node:assert/strict";
import { validate } from "../server/domain.mjs";
import { moveTask, pointsOf } from "../src/board.js";

test("Una historia debe pertenecer a un sprint existente y al terminar aumenta su avance", () => {
  const sprints = [{ id: "s1", name: "Sprint de prueba", goal: "Validar avance" }];
  const task = { id: "t1", title: "Historia ficticia", status: "backlog", points: 5, sprintId: "", priority: "media", owner: "Equipo" };
  const planned = moveTask(task, "todo", sprints[0].id);
  assert.ok(validate({ tasks: [{ ...planned, sprintId: "inexistente" }], sprints }));
  assert.equal(validate({ tasks: [planned], sprints }), undefined);
  assert.equal(pointsOf([planned].filter(t => t.status === "done")), 0);
  const done = moveTask(planned, "done", sprints[0].id);
  assert.equal(validate({ tasks: [done], sprints }), undefined);
  assert.equal(pointsOf([done].filter(t => t.status === "done")), 5);
  assert.equal(pointsOf([done]), pointsOf([planned]));
});
