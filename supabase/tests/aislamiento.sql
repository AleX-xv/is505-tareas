-- Prueba transaccional con dos sesiones ficticias.
begin;
set local role anon;
set local request.headers = '{"x-workspace":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"}';
do $$
declare
  fixture jsonb := '{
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
}';
  saved jsonb;
begin
  saved := public.is505_tablero(0,fixture);
  if saved->'data' is distinct from fixture or public.is505_tablero(null,null) is distinct from saved then
    raise exception 'Lectura o escritura incorrecta';
  end if;
  if public.is505_tablero(0,fixture)->>'conflict' is distinct from 'true' then
    raise exception 'Se esperaba un conflicto';
  end if;
  perform set_config('request.headers','{"x-workspace":"bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"}',true);
  if public.is505_tablero(null,null)->>'revision' is distinct from '0' then
    raise exception 'Un espacio pudo leer datos ajenos';
  end if;
end;
$$;
rollback;
