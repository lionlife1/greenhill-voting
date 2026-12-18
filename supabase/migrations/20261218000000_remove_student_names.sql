-- Student names must never leave the voting computer, so the database no longer
-- stores or accepts them. Existing rows were test data and are deleted.
-- Note: with no voter identity there is no server-side protection against
-- someone voting more than once.

drop function if exists public.cast_vote(text, text, text, jsonb);
drop table if exists public.votes;
drop table if exists public.voters;

create table public.votes (
  id bigint generated always as identity primary key,
  grade smallint not null,
  advisory text not null,
  created_at timestamptz not null default now()
);
create index votes_advisory_idx on public.votes (advisory);

alter table public.votes enable row level security;
revoke all on public.votes from anon, authenticated;

-- p_advisory is the voter's own advisory. It is only used to check the picks
-- (own grade required, can't vote for yourself) and is not stored.
create or replace function public.cast_vote(p_advisory text, p_picks jsonb)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_grade smallint;
  k text;
  v text;
begin
  if p_advisory is null or p_advisory !~ '^(9|10|11|12)-([1-9]|1[0-2])$' then
    raise exception 'invalid_advisory';
  end if;
  v_grade := split_part(p_advisory, '-', 1)::smallint;
  if p_picks is null or jsonb_typeof(p_picks) <> 'object' then
    raise exception 'invalid_picks';
  end if;
  if not (p_picks ? v_grade::text) then
    raise exception 'own_grade_required';
  end if;
  for k, v in select key, value from jsonb_each_text(p_picks) loop
    if v !~ '^(9|10|11|12)-([1-9]|1[0-2])$' or split_part(v, '-', 1) <> k then
      raise exception 'invalid_picks';
    end if;
    if v = p_advisory then
      raise exception 'own_advisory';
    end if;
  end loop;

  insert into public.votes (grade, advisory)
  select key::smallint, value from jsonb_each_text(p_picks);
  return 'ok';
end;
$$;

-- get_tallies() still reads public.votes(advisory); recreate it so it binds to the new table.
create or replace function public.get_tallies()
returns table (advisory text, grade smallint, votes bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select g || '-' || n as advisory, g::smallint as grade,
         (select count(*) from public.votes v where v.advisory = g || '-' || n) as votes
  from unnest(array[9,10,11,12]) as g, generate_series(1, 12) as n
  order by g, n;
$$;

revoke all on function public.cast_vote(text, jsonb) from public;
revoke all on function public.get_tallies() from public;
grant execute on function public.cast_vote(text, jsonb) to anon, authenticated;
grant execute on function public.get_tallies() to anon, authenticated;
