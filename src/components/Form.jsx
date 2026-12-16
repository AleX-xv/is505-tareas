import { useState, useRef, useEffect } from "react";
import { createId, priorities } from "../board.js";
import { StatusOptions } from "./Todo.jsx";

export function Failure({ error, reload }) {
  if (!error) return null;
  return (
    <div className="error" role="alert">
      <span>{error}</span>
      <button type="button" onClick={reload}>Recargar tablero</button>
    </div>
  );
}

export default function Form({ editor, sprints, owners, close, save, remove, busy, error, reload }) {
  const { item, kind } = editor;
  const sprint = kind === "sprint";
  const dialog = useRef(null);
  const [deleting, setDeleting] = useState(false);
  const [status, setStatus] = useState(item.status);
  const [target, setTarget] = useState(item.sprintId || editor.sprintId || sprints[0]?.id || "");
  const [invalid, setInvalid] = useState("");
  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);

  function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const text = (key) => String(fields.get(key) ?? "").trim();
    const id = item.id || createId();
    if (sprint) {
      const name = text("name");
      const goal = text("goal");
      if (!name || !goal) return setInvalid("Escribe el nombre y el objetivo.");
      if (sprints.some((s) => s.id !== id && s.name.toLowerCase() === name.toLowerCase())) {
        return setInvalid("Ya existe un sprint con este nombre.");
      }
      save({ id, name, goal });
    } else {
      const title = text("title");
      const owner = text("owner");
      if (!title || !owner) return setInvalid("Escribe el título y el responsable.");
      save({ id, title, status, sprintId: status === "backlog" ? "" : target,
        points: Number(text("points")), priority: text("priority"), owner });
    }
  }

  return (
    <dialog ref={dialog} onCancel={(event) => { event.preventDefault(); if (!busy) close(); }} aria-labelledby="editorTitle">
      <div className="line">
        <h2 id="editorTitle">{sprint ? item.id ? "Editar sprint" : "Nuevo sprint" : item.id ? "Editar historia" : "Nueva historia"}</h2>
        <button className="close" type="button" disabled={busy} onClick={close} aria-label="Cerrar">×</button>
      </div>
      <form onSubmit={submit} hidden={deleting}>
        <fieldset disabled={busy}>
          {sprint ? <>
            <label>Nombre del sprint<input name="name" defaultValue={item.name} maxLength={50} required /></label>
            <label>Objetivo<textarea name="goal" rows="3" defaultValue={item.goal} maxLength={180} required /></label>
          </> : <>
            <label>Historia de usuario<textarea name="title" rows="2" maxLength={140} defaultValue={item.title} placeholder="Como estudiante, quiero…" required /></label>
            <div className="fields">
              <label>Estado<select value={status} onChange={(e) => setStatus(e.target.value)}><StatusOptions hasSprint={sprints.length > 0} /></select></label>
              <label>Sprint<select value={status === "backlog" ? "" : target} disabled={status === "backlog"} onChange={(e) => setTarget(e.target.value)} required>
                <option value="" disabled>Sin sprint</option>
                {sprints.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select></label>
              <label>Prioridad<select name="priority" defaultValue={item.priority || "media"}>
                {priorities.map((p) => <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>)}
              </select></label>
              <label>Puntos<input type="number" min="1" max="100" step="1" name="points" defaultValue={item.points ?? 3} required /></label>
            </div>
            <label>Responsable<input name="owner" list="members" placeholder="Nombre o alias" maxLength={40} defaultValue={item.owner} required /></label>
            <datalist id="members">{owners.map((owner) => <option key={owner} value={owner}/>)}</datalist>
          </>}
          {invalid && <p role="alert">{invalid}</p>}
          <div className="actions">
            {item.id && <button type="button" className="danger" onClick={() => setDeleting(true)}>Eliminar</button>}
            <button type="button" onClick={close}>Cancelar</button>
            <button className="primary" type="submit">{busy ? "Guardando…" : "Guardar"}</button>
          </div>
        </fieldset>
      </form>
      {deleting && <>
        <p>¿Eliminar «{item.title || item.name}»? {sprint && "Las historias de este sprint volverán al backlog."}</p>
        <div className="actions">
          <button disabled={busy} onClick={() => setDeleting(false)}>Volver</button>
          <button className="danger" disabled={busy} onClick={remove}>Confirmar eliminación</button>
        </div>
      </>}
      <Failure error={error} reload={reload}/>
    </dialog>
  );
}
