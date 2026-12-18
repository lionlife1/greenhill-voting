-- Applied to the Supabase project via the Supabase MCP.
-- Each grade has 11 advisories, so only accept and report positions 1 to 11.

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
  if p_advisory !~ '^(9|10|11|12)-([1-9]|1[01])$' then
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
    if v !~ '^(9|10|11|12)-([1-9]|1[01])$' or split_part(v, '-', 1) <> k then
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
  from unnest(array[9,10,11,12]) as g, generate_series(1, 11) as n
  order by g, n;
$$;

create or replace function public.submit_score(p_judge text, p_advisory text, p_scores int[])
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_grade smallint;
  v_need int;
  s int;
begin
  if p_judge is null or p_judge <> all (array[
    'Dean Miller', 'Mr. Worcester', 'Mrs. Davis', 'Mr. Turbyne', 'Mrs. Fisher', 'Mr. Mills',
    'Mr. Todd', 'Mr. Olympia', 'Mrs. Crockett', 'Mr. Lopez', 'Mr. Martinez'
  ]) then
    raise exception 'invalid_judge';
  end if;
  if p_advisory is null or p_advisory !~ '^(9|10|11|12)-([1-9]|1[01])$' then
    raise exception 'invalid_advisory';
  end if;
  v_grade := split_part(p_advisory, '-', 1)::smallint;
  v_need := case when v_grade <= 10 then 5 else 6 end;
  if p_scores is null or coalesce(array_length(p_scores, 1), 0) <> v_need then
    raise exception 'invalid_scores';
  end if;
  foreach s in array p_scores loop
    if s is null or s < 1 or s > 5 then
      raise exception 'invalid_scores';
    end if;
  end loop;

  insert into public.judge_scores (judge, advisory, grade, scores, total)
  values (p_judge, p_advisory, v_grade, p_scores::smallint[],
          (select sum(x) from unnest(p_scores) as x))
  on conflict (judge, advisory) do update
    set scores = excluded.scores, total = excluded.total, updated_at = now();
  return 'ok';
end;
$$;

create or replace function public.get_judge_results()
returns table (advisory text, grade smallint, judges bigint, avg_total numeric, max_total smallint)
language sql
stable
security definer
set search_path = ''
as $$
  select g || '-' || n as advisory, g::smallint as grade,
         count(s.id) as judges,
         round(avg(s.total), 2) as avg_total,
         (case when g <= 10 then 25 else 30 end)::smallint as max_total
  from unnest(array[9,10,11,12]) as g
  cross join generate_series(1, 11) as n
  left join public.judge_scores s on s.advisory = g || '-' || n
  group by g, n
  order by g, n;
$$;
