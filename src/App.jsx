import { useState, useRef, useEffect } from "react";
import Form from "./components/Form.jsx";
import FilterButton from "./components/FilterButton.jsx";
import Todo from "./components/Todo.jsx";
import { FILTERS, isTaskList, renameTask, toggleTask } from "./tasks.js";

const STORAGE_KEY = "todomatics.tasks.v1";

function loadTasks(initial) {
  try {
    const list = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (isTaskList(list)) return list;
  } catch {
    // Un navegador con almacenamiento restringido puede trabajar en memoria.
  }
  return initial;
}

function App({ tasks: initial }) {
  const [tasks, setTasks] = useState(() => loadTasks(initial));
  const [filter, setFilter] = useState("Todas");
  const [saved, setSaved] = useState(true);
  const listHeadingRef = useRef(null);
  const nextId = useRef(0);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }, [tasks]);

  function toggleTaskCompleted(id) {
    setTasks((current) => toggleTask(current, id));
  }

  function deleteTask(id) {
    setTasks((current) => current.filter((task) => id !== task.id));
    listHeadingRef.current.focus();
  }

  function editTask(id, newName) {
    setTasks((current) => renameTask(current, id, newName));
  }

  function addTask(name) {
    const id = "todo-" + Date.now() + "-" + nextId.current++;
    const newTask = { id, name, completed: false };
    setTasks((current) => [...current, newTask]);
    if (filter === "Completadas") setFilter("Todas");
  }

  const completed = tasks.filter(FILTERS.Completadas).length;
  const taskList = tasks.filter(FILTERS[filter]).map((task) => (
    <Todo
      id={task.id}
      name={task.name}
      completed={task.completed}
      key={task.id}
      toggleTaskCompleted={toggleTaskCompleted}
      deleteTask={deleteTask}
      editTask={editTask}
    />
  ));

  return (
    <main>
      <header>
        <div>
          <p className="eyebrow">Mi proyecto DevOps</p>
          <h1>TodoMatic</h1>
        </div>
        <div className="progress" aria-live="polite">
          <strong>{completed} / {tasks.length}</strong>
          Completadas
          <progress aria-label="Tareas completadas" value={completed} max={tasks.length || 1} />
        </div>
      </header>
      <section aria-label="Gestión de tareas">
        <Form addTask={addTask} />
        <div className="filters" role="group" aria-label="Filtrar tareas">
          {Object.keys(FILTERS).map((name) => (
            <FilterButton key={name} name={name} isPressed={name === filter} setFilter={setFilter} />
          ))}
        </div>
        <h2 id="list-heading" tabIndex="-1" ref={listHeadingRef} aria-live="polite">
          {taskList.length} {taskList.length === 1 ? "tarea" : "tareas"}
        </h2>
        <ul aria-labelledby="list-heading">
          {taskList}
        </ul>
        {!taskList.length && <p className="empty">No hay tareas en esta lista.</p>}
      </section>
      <footer>
        <p role="status">{saved ? "Tus tareas se guardan en este navegador." : "Los cambios solo durarán hasta que recargues la página."}</p>
        Adaptación de <a href="https://github.com/mdn/todo-react">MDN TodoMatic</a>
        {" · "}<a href="https://github.com/israelgo93/is505-tareas">Código fuente</a>
        {" · "}<a href="./LICENSE">Licencia MPL 2.0</a>
      </footer>
    </main>
  );
}

export default App;
