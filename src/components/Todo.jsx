import { columns } from "../board.js";

export function StatusOptions({ hasSprint }) {
  return Object.entries(columns).map(([value, label]) => (
    <option key={value} value={value} disabled={!hasSprint && value !== "backlog"}>{label}</option>
  ));
}

export default function Todo({ task, onEdit, onMove, disabled, hasSprint, onDrag }) {
  const { title, priority, status, owner, points, id } = task;
  const initials = owner.split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join("");
  return (
    <li className="ticket" draggable={!disabled}
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", id);
        onDrag(id);
      }}
      onDragEnd={() => onDrag("")}
    >
      <button className="open-ticket" disabled={disabled} onClick={() => onEdit(task)} aria-label={"Editar " + title}>
        <span className="line">
          <span className={"priority " + priority}>{priority}</span>
          <span className="pencil" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m4 16 12-12 4 4-12 12-5 1 1-5ZM13 7l4 4"/></svg></span>
        </span>
        <strong>{title}</strong>
      </button>
      <div className="line ticket-info">
        <span className="owner"><b aria-hidden="true">{initials || "?"}</b>{owner || "Sin asignar"}</span>
        <span className="score">{points} {points === 1 ? "pt" : "pts"}</span>
      </div>
      <select aria-label={"Estado de " + title} disabled={disabled}
        value={status} onChange={(event) => onMove(id, event.target.value)}>
        <StatusOptions hasSprint={hasSprint} />
      </select>
    </li>
  );
}
