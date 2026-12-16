export const schema = {
  "sprints": {
    "id": "string",
    "name": "string",
    "goal": "string"
  },
  "tasks": {
    "id": "string",
    "title": "string",
    "status": "string",
    "points": "number",
    "sprintId": "string",
    "priority": "string",
    "owner": "string"
  }
}
export const example = {
  "sprints": [
    {
      "id": "s1",
      "name": "Sprint 1",
      "goal": "Reserva"
    }
  ],
  "tasks": [
    {
      "id": "t1",
      "title": "Consultar cupos",
      "status": "todo",
      "points": 3,
      "sprintId": "s1",
      "priority": "alta",
      "owner": "Equipo 1"
    }
  ]
}
export const invalidExample = {...example, tasks:[{...example.tasks[0],points:-1}]}

export function validate({tasks,sprints}){
  if(sprints.some(s=>!s.name.trim()))return 'El sprint necesita un nombre.'
  if(tasks.some(t=>!t.title.trim() || !['backlog','todo','doing','done'].includes(t.status) || !['alta','media','baja'].includes(t.priority) || t.points<1 || t.points>100 || (t.sprintId && !sprints.some(s=>s.id===t.sprintId))))return 'Verifica el sprint, el estado, la prioridad y los puntos de cada historia.'
}
