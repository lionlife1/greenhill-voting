-- Applied to the Supabase project via the Supabase MCP.
-- Faculty rubric scores. Grades 9-10 (Gingerbread People) have 5 categories, grades 11-12
-- (Gingerbread House) have 6, each scored 1 to 5.
create table public.judge_scores (
  id bigint generated always as identity primary key,
  judge text not null,
  advisory text not null,
  grade smallint not null,
  scores smallint[] not null,
  total smallint not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (judge, advisory)
);

alter table public.judge_scores enable row level security;
revoke all on public.judge_scores from anon, authenticated;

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
  if p_advisory is null or p_advisory !~ '^(9|10|11|12)-([1-9]|1[0-2])$' then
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

-- Advisories a judge has already scored, so the form can pick up where they left off.
create or replace function public.get_judged(p_judge text)
returns table (advisory text)
language sql
stable
security definer
set search_path = ''
as $$
  select s.advisory from public.judge_scores s where s.judge = p_judge;
$$;

-- Average rubric total per advisory (null when no judge has scored it yet).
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
  cross join generate_series(1, 12) as n
  left join public.judge_scores s on s.advisory = g || '-' || n
  group by g, n
  order by g, n;
$$;

revoke all on function public.submit_score(text, text, int[]) from public;
revoke all on function public.get_judged(text) from public;
revoke all on function public.get_judge_results() from public;
grant execute on function public.submit_score(text, text, int[]) to anon, authenticated;
grant execute on function public.get_judged(text) to anon, authenticated;
grant execute on function public.get_judge_results() to anon, authenticated;
