-- =====================================================================
-- Party Room Diary v30 — Admin: Personal Mode ON/OFF
-- Run this ONCE in Supabase Dashboard > SQL Editor
-- =====================================================================
create or replace function public.admin_set_personal(p_cafe uuid, p_on boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists(select 1 from admins where user_id = auth.uid()) then
    raise exception 'not allowed';
  end if;
  insert into cafe_data(cafe_id, data, updated_at)
  values (p_cafe, jsonb_build_object('personal', p_on), now())
  on conflict (cafe_id) do update
    set data = coalesce(cafe_data.data, '{}'::jsonb) || jsonb_build_object('personal', p_on),
        updated_at = now();
end $$;
revoke all on function public.admin_set_personal(uuid, boolean) from public, anon;
grant execute on function public.admin_set_personal(uuid, boolean) to authenticated;
