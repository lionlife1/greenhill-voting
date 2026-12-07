-- Applied to the Supabase project via the Supabase MCP.
create table public.voters (
  id bigint generated always as identity primary key,
  first_name text not null,
  last_name text not null,
  name_key text not null unique,
  advisory text not null,
  grade smallint not null,
  created_at timestamptz not null default now()
);

create table public.votes (
  id bigint generated always as identity primary key,
  voter_id bigint not null references public.voters(id) on delete cascade,
  grade smallint not null,
  advisory text not null,
  created_at timestamptz not null default now(),
  unique (voter_id, grade)
);
create index votes_advisory_idx on public.votes (advisory);

alter table public.voters enable row level security;
alter table public.votes enable row level security;
revoke all on public.voters, public.votes from anon, authenticated;

create or replace function public.cast_vote(p_first text, p_last text, p_advisory text, p_picks jsonb)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_first text := btrim(coalesce(p_first, ''));
  v_last text := btrim(coalesce(p_last, ''));
  v_key text;
  v_grade smallint;
  v_voter bigint;
  k text;
  v text;
begin
  if v_first = '' or v_last = '' or length(v_first) > 60 or length(v_last) > 60 then
    raise exception 'invalid_name';
  end if;
  if p_advisory !~ '^(9|10|11|12)-([1-9]|1[0-2])$' then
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

  v_key := lower(regexp_replace(v_first, '\s+', ' ', 'g')) || '|' || lower(regexp_replace(v_last, '\s+', ' ', 'g'));
  insert into public.voters (first_name, last_name, name_key, advisory, grade)
  values (v_first, v_last, v_key, p_advisory, v_grade)
  on conflict (name_key) do nothing
  returning id into v_voter;
  if v_voter is null then
    raise exception 'already_voted';
  end if;

  insert into public.votes (voter_id, grade, advisory)
  select v_voter, key::smallint, value from jsonb_each_text(p_picks);
  return 'ok';
end;
$$;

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

revoke all on function public.cast_vote(text, text, text, jsonb) from public;
revoke all on function public.get_tallies() from public;
grant execute on function public.cast_vote(text, text, text, jsonb) to anon, authenticated;
grant execute on function public.get_tallies() to anon, authenticated;
