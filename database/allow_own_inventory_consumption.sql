drop policy if exists "allow_authenticated_own_waste_log_insert"
on public."Waste_log";

drop policy if exists "Users can add their own waste logs"
on public."Waste_log";

create or replace function public.can_insert_own_waste_log(
    p_product_id text,
    p_user_id text
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public."FOOD_ITEM" as food_item
        join public."User" as app_user
          on food_item."USER_ID" = app_user."User_id"
        where food_item."PRODUCT_ID"::text = p_product_id
          and app_user."User_id"::text = p_user_id
          and app_user."Auth_user_ID" = (select auth.uid())
    );
$$;

revoke all on function public.can_insert_own_waste_log(text, text)
from public, anon, authenticated;

grant execute on function public.can_insert_own_waste_log(text, text)
to authenticated;

create or replace function public.consume_inventory_item(
    p_item_id bigint,
    p_reason text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
    v_user_id public."User"."User_id"%type;
    v_product_id public."FOOD_ITEM"."PRODUCT_ID"%type;
    v_quantity public."FOOD_ITEM"."QUANTITY"%type;
begin
    if (select auth.uid()) is null then
        raise exception 'Authentication required' using errcode = '42501';
    end if;

    if p_reason is null or p_reason not in ('eaten', 'binned') then
        raise exception 'Invalid inventory action' using errcode = '22023';
    end if;

    select app_user."User_id"
    into v_user_id
    from public."User" as app_user
    where app_user."Auth_user_ID" = (select auth.uid());

    if not found then
        raise exception 'User profile not found' using errcode = 'P0002';
    end if;

    select food_item."PRODUCT_ID", food_item."QUANTITY"
    into v_product_id, v_quantity
    from public."FOOD_ITEM" as food_item
    where food_item."ITEM_ID" = p_item_id
      and food_item."USER_ID" = v_user_id
    for update;

    if not found then
        raise exception 'Inventory item not found' using errcode = 'P0002';
    end if;

    if v_product_id is null or not exists (
        select 1
        from public."Product" as product
        where product.product_id = v_product_id
    ) then
        raise exception 'Inventory item is linked to a missing product' using errcode = '23503';
    end if;

    insert into public."Waste_log" (
        "Product_id", "Quantity", "Reason", "Wasted_on", "User_ID"
    )
    values (
        v_product_id, coalesce(v_quantity, 0), p_reason, current_date, v_user_id
    );

    delete from public."FOOD_ITEM"
    where "ITEM_ID" = p_item_id
      and "USER_ID" = v_user_id;

    return jsonb_build_object('id', p_item_id, 'success', true);
end;
$$;

revoke all on function public.consume_inventory_item(bigint, text)
from public, anon, authenticated;

grant execute on function public.consume_inventory_item(bigint, text)
to authenticated;

create policy "Users can add their own waste logs"
on public."Waste_log"
for insert
to authenticated
with check (
    (select public.can_insert_own_waste_log(
        "Waste_log"."Product_id"::text,
        "Waste_log"."User_ID"::text
    ))
);

drop policy if exists "allow_authenticated_own_food_item_delete"
on public."FOOD_ITEM";

create policy "allow_authenticated_own_food_item_delete"
on public."FOOD_ITEM"
for delete
to authenticated
using (
    exists (
        select 1
        from public."User" as app_user
        where app_user."User_id" = "USER_ID"
          and app_user."Auth_user_ID"::text = (select auth.uid())::text
    )
);

notify pgrst, 'reload schema';
