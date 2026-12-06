drop policy if exists "allow_authenticated_own_waste_log_insert"
on public."Waste_log";

create policy "allow_authenticated_own_waste_log_insert"
on public."Waste_log"
for insert
to authenticated
with check (
    exists (
        select 1
        from public."User" as app_user
        where app_user."User_id" = "User_ID"
          and app_user."Auth_user_ID"::text = (select auth.uid())::text
    )
);
