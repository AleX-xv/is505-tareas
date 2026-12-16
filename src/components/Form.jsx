import { useState, useRef } from "react";

function Form({ addTask }) {
  const [name, setName] = useState("");
  const inputRef = useRef(null);

  function handleSubmit(event) {
    event.preventDefault();
    if (!name.trim()) return;
    addTask(name.trim());
    setName("");
    inputRef.current.focus();
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="new-todo-input">¿Qué tienes que hacer?</label>
      <div className="row">
        <input
          type="text"
          id="new-todo-input"
          placeholder="Escribe una tarea"
          autoComplete="off"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          maxLength={160}
          ref={inputRef}
        />
        <button type="submit" className="primary" disabled={!name.trim()}>Añadir</button>
      </div>
    </form>
  );
}

export default Form;
