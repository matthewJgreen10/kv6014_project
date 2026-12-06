-- Run once in Supabase SQL Editor. Authenticated users get aggregate scores,
-- without direct access to other users' waste-log rows.
create or replace function public.get_leaderboard(p_days integer default null)
returns table (id bigint, name text, score bigint)
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
    with user_scores as (
        select
            waste_log."User_ID" as user_id,
            sum(
                case lower(btrim(coalesce(waste_log."Reason", '')))
                    when 'eaten' then 1
                    when 'binned' then -1
                    else 0
                end
            )::bigint as score
        from public."Waste_log" as waste_log
        where p_days is null
           or (
               waste_log."Wasted_on" is not null
               and waste_log."Wasted_on"::date >= current_date - p_days
           )
        group by waste_log."User_ID"
    )
    select
        row_number() over (
            order by
                user_scores.score desc,
                lower(coalesce(app_user.name::text, 'Unknown')),
                user_scores.user_id
        ) as id,
        coalesce(app_user.name::text, 'Unknown') as name,
        user_scores.score
    from user_scores
    left join public."User" as app_user
        on app_user."User_id" = user_scores.user_id
    order by
        user_scores.score desc,
        lower(coalesce(app_user.name::text, 'Unknown')),
        user_scores.user_id;
$$;

revoke all on function public.get_leaderboard(integer) from public, anon;
grant execute on function public.get_leaderboard(integer) to authenticated;
