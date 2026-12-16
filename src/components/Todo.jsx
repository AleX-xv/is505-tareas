import { useEffect, useRef, useState } from "react";

function Todo({ id, name, completed, toggleTaskCompleted, editTask, deleteTask }) {
  const [isEditing, setEditing] = useState(false);
  const [newName, setNewName] = useState(name);
  const editFieldRef = useRef(null);
  const editButtonRef = useRef(null);
  const wasEditing = useRef(false);

  useEffect(() => {
    if (isEditing) editFieldRef.current.select();
    else if (wasEditing.current) editButtonRef.current.focus();
    wasEditing.current = isEditing;
  }, [isEditing]);

  function handleSubmit(event) {
    event.preventDefault();
    if (!newName.trim()) return;
    editTask(id, newName);
    setEditing(false);
  }

  const editingTemplate = (
    <form onSubmit={handleSubmit}>
      <label htmlFor={id}>Nuevo nombre</label>
      <input
        id={id}
        type="text"
        value={newName}
        onChange={(event) => setNewName(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setEditing(false);
        }}
        maxLength={160}
        required
        ref={editFieldRef}
      />
      <div className="actions">
        <button type="button" onClick={() => setEditing(false)}>Cancelar</button>
        <button type="submit" className="primary" disabled={!newName.trim()}>Guardar</button>
      </div>
    </form>
  );

  const viewTemplate = (
    <>
      <label className="task" htmlFor={id}>
        <input
          id={id}
          type="checkbox"
          checked={completed}
          onChange={() => toggleTaskCompleted(id)}
        />
        <span>{name}</span>
      </label>
      <div className="actions">
        <button
          type="button"
          aria-label={"Editar " + name}
          onClick={() => {
            setNewName(name);
            setEditing(true);
          }}
          ref={editButtonRef}
        >
          Editar
        </button>
        <button
          type="button"
          className="danger"
          aria-label={"Eliminar " + name}
          onClick={() => deleteTask(id)}
        >
          Eliminar
        </button>
      </div>
    </>
  );

  return <li>{isEditing ? editingTemplate : viewTemplate}</li>;
}

export default Todo;
