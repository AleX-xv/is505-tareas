export default function Filters({ owners, query, setQuery, owner, setOwner, priority, setPriority, reset, active }) {
  return (
    <div className="filters" role="search" aria-label="Filtrar historias">
      <label className="search">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        <input type="search" aria-label="Buscar historias" placeholder="Buscar historias" value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      <select aria-label="Responsable" value={owner} onChange={(e) => setOwner(e.target.value)}>
        <option value="">Responsables</option>
        {owners.map((name) => <option key={name}>{name}</option>)}
      </select>
      <select aria-label="Prioridad" value={priority} onChange={(e) => setPriority(e.target.value)}>
        <option value="">Prioridad</option>
        <option value="alta">Alta</option>
        <option value="media">Media</option>
        <option value="baja">Baja</option>
      </select>
      {active && <button className="link" onClick={reset}>Limpiar filtros</button>}
    </div>
  );
}
