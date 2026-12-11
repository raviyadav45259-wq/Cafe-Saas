-- =====================================================================
-- Party Room Diary v12 — Working Hours in Public Booking View
-- =====================================================================

create or replace function public.public_cafe_view(p_cafe uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  c_row cafes%rowtype;
  d jsonb;
  busy jsonb;
begin
  select * into c_row from cafes
   where id = p_cafe
     and status in ('trial','active')
     and now() < coalesce(paid_until, trial_ends);
  if not found then
    return jsonb_build_object('error', 'Cafe page not available');
  end if;

  select data into d from cafe_data where cafe_id = p_cafe;
  if d is null then d := '{}'::jsonb; end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'date', b->>'date',
    'room', b->>'room',
    'start', (b->>'start')::int,
    'dur', (b->>'dur')::int
  )), '[]'::jsonb)
  into busy
  from jsonb_array_elements(coalesce(d->'bookings', '[]'::jsonb)) as b
  where coalesce(b->>'status', 'confirmed') <> 'cancelled'
    and (b->>'date') >= to_char(now() at time zone 'Asia/Kolkata', 'YYYY-MM-DD');

  return jsonb_build_object(
    'cafe', coalesce(d->>'cafe', c_row.name, 'Party Cafe'),
    'owner_wa', coalesce(nullif(d->>'owner',''), c_row.phone, ''),
    'loc', coalesce(d->>'loc', ''),
    'gap', coalesce((d->>'gap')::int, 0),
    'open_m', coalesce((d->>'openM')::int, 600),
    'close_m', coalesce((d->>'closeM')::int, 1380),
    'logo', coalesce(d->'rcp'->>'logo', ''),
    'addr', coalesce(d->'rcp'->>'addr', ''),
    'gallery', coalesce(d->'gallery', '[]'::jsonb),
    'rooms', coalesce(d->'rooms', '[]'::jsonb),
    'packages', coalesce(d->'packages', '[]'::jsonb),
    'addons', coalesce(d->'addons', '[]'::jsonb),
    'busy', busy
  );
end $$;

grant execute on function public.public_cafe_view(uuid) to anon, authenticated;
