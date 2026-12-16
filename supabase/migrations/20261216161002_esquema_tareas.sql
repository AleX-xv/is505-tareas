-- Aplicación tablero. Las tablas de trabajo no están expuestas por la API REST.
begin;
create schema tablero;
revoke all on schema tablero from public, anon, authenticated;
grant usage on schema tablero to anon;
create function tablero.space_id() returns text
language sql stable security invoker set search_path = '' as $$
  select case when k ~ '^[0-9a-f]{64}$' then
    encode(sha256(convert_to(k, 'UTF8')), 'hex') end
  from (select nullif(current_setting('request.headers',true),'')::jsonb ->> 'x-workspace' as k) as req;
$$;
revoke all on function tablero.space_id() from public, authenticated;
grant execute on function tablero.space_id() to anon;
create table tablero.spaces (
  space text primary key,
  revision integer not null default 0,
  updated_at timestamptz not null default now()
);
create table tablero.sprints (
  space text not null references tablero.spaces(space) on delete cascade,
  position integer not null,
  "id" text not null check(length(id) between 1 and 128),
  "name" text not null check(length(trim(name)) between 1 and 128),
  "goal" text not null,
  primary key(space,id)
);
create table tablero.tasks (
  space text not null references tablero.spaces(space) on delete cascade,
  position integer not null,
  "id" text not null check(length(id) between 1 and 128),
  "title" text not null check(length(trim(title)) between 1 and 140),
  "status" text not null check(status in ('backlog','todo','doing','done')),
  "points" integer not null check(points between 1 and 100),
  "sprintId" text,
  "priority" text not null check(priority in ('alta','media','baja')),
  "owner" text not null,
  primary key(space,id),
  foreign key(space,"sprintId") references tablero.sprints(space,id) on delete cascade
);
create index tasks_ref_idx on tablero.tasks(space,"sprintId");
alter table tablero.spaces enable row level security;
revoke all on tablero.spaces from public, authenticated, anon;
grant select,insert,update,delete on tablero.spaces to anon;
create policy isolated on tablero.spaces for all to anon
  using (space=(select tablero.space_id())) with check (space=(select tablero.space_id()));
alter table tablero.sprints enable row level security;
revoke all on tablero.sprints from public, authenticated, anon;
grant select,insert,update,delete on tablero.sprints to anon;
create policy isolated on tablero.sprints for all to anon
  using (space=(select tablero.space_id())) with check (space=(select tablero.space_id()));
alter table tablero.tasks enable row level security;
revoke all on tablero.tasks from public, authenticated, anon;
grant select,insert,update,delete on tablero.tasks to anon;
create policy isolated on tablero.tasks for all to anon
  using (space=(select tablero.space_id())) with check (space=(select tablero.space_id()));

-- Cada llamada es una transacción. El número de revisión evita sobrescribir otra sesión.
create function public.is505_tablero(expected integer default null, payload jsonb default null)
returns jsonb language plpgsql security invoker set search_path = '' as $body$
declare
  wid text := tablero.space_id();
  ver integer;
  result jsonb;
begin
  if wid is null then raise exception 'Falta la sesión' using errcode='42501'; end if;
  if payload is not null then
    if octet_length(payload::text)>360000 or jsonb_typeof(payload->'sprints') is distinct from 'array'
      or jsonb_typeof(payload->'tasks') is distinct from 'array' then
      raise exception 'Datos incorrectos' using errcode='22023';
    end if;
    if jsonb_array_length(payload->'sprints')>1000 or jsonb_array_length(payload->'tasks')>1000 then
      raise exception 'Demasiados registros' using errcode='22023';
    end if;
    insert into tablero.spaces(space) values(wid) on conflict do nothing;
    select revision into ver from tablero.spaces where space=wid for update;
    if ver is distinct from expected then return jsonb_build_object('conflict',true); end if;
    delete from tablero.tasks where space=wid;
    delete from tablero.sprints where space=wid;
    insert into tablero.sprints
    select wid,i::int,(r->>'id')::text,(r->>'name')::text,(r->>'goal')::text
    from jsonb_array_elements(payload->'sprints') with ordinality as records(r,i);
    insert into tablero.tasks
    select wid,i::int,(r->>'id')::text,(r->>'title')::text,(r->>'status')::text,(r->>'points')::integer,nullif(r->>'sprintId',''),(r->>'priority')::text,(r->>'owner')::text
    from jsonb_array_elements(payload->'tasks') with ordinality as records(r,i);

    update tablero.spaces set revision=revision+1,updated_at=now() where space=wid;
  end if;
  select jsonb_build_object('revision',revision,'data',case when revision=0 then null else
    jsonb_build_object('sprints', (select coalesce(jsonb_agg((to_jsonb(q)-'space'-'position') order by q.position),'[]'::jsonb) from tablero.sprints q where space=wid),'tasks', (select coalesce(jsonb_agg((to_jsonb(q)-'space'-'position') || jsonb_build_object('sprintId',coalesce(q."sprintId",'')) order by q.position),'[]'::jsonb) from tablero.tasks q where space=wid)) end)
    into result from tablero.spaces where space=wid;
  return coalesce(result,jsonb_build_object('revision',0,'data',null));
end
$body$;
revoke all on function public.is505_tablero(integer,jsonb) from public, anon, authenticated;
grant execute on function public.is505_tablero(integer,jsonb) to anon;
notify pgrst, 'reload schema';
commit;
