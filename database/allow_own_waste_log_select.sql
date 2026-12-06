grant select on table public."Waste_log" to authenticated;

drop policy if exists "authenticated_can_read_own_waste_log"
on public."Waste_log";

create policy "authenticated_can_read_own_waste_log"
on public."Waste_log"
for select
to authenticated
using (
    exists (
        select 1
        from public."User" as app_user
        where app_user."User_id" = "Waste_log"."User_ID"
          and app_user."Auth_user_ID"::text = (select auth.uid())::text
    )
);
