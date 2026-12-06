-- Leaderboard fix (SCRUM-48): NOT RUN YET. The team must approve it first.
--
-- Problem: RLS on Waste_log/User only lets the logged-in user read their own rows,
-- so the leaderboard only ever sees one user.
-- Fix: a SECURITY DEFINER function that reads every Waste_log row but only
-- RETURNS user_id, name and score. No emails, no single log rows, no writes.
-- RLS on the tables stays exactly as it is.
--
-- days = null -> all time, 7 -> last 7 days, 30 -> last 30 days.
-- Score: eaten = +1, binned = -1, anything else = 0.

create or replace function public.leaderboard_scores(days integer default null)
returns table (user_id bigint, name text, score bigint)
language sql
stable
security definer
set search_path = public
as $$
  select w."User_ID"::bigint,
         u.name::text,
         sum(case lower(trim(w."Reason"))
               when 'eaten'  then 1
               when 'binned' then -1
               else 0
             end)::bigint
  from "Waste_log" w
  left join "User" u on u."User_id" = w."User_ID"
  where days is null
     or w."Wasted_on"::date >= current_date - days
  group by w."User_ID", u.name;
$$;

-- Only logged-in users can call it (not anonymous visitors).
revoke all on function public.leaderboard_scores(integer) from public, anon;
grant execute on function public.leaderboard_scores(integer) to authenticated;

-- Undo (if needed):
-- drop function public.leaderboard_scores(integer);
