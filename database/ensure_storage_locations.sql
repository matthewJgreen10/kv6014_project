insert into public."Storage_location" (name)
select required.location_name
from (values ('Fridge'), ('Freezer'), ('Cupboard')) as required(location_name)
where not exists (
    select 1
    from public."Storage_location" as existing
    where lower(btrim(existing.name)) = lower(required.location_name)
);

grant select on table public."Storage_location" to authenticated;

drop policy if exists "authenticated_can_read_storage_locations"
on public."Storage_location";

create policy "authenticated_can_read_storage_locations"
on public."Storage_location"
for select
to authenticated
using (true);

notify pgrst, 'reload schema';
