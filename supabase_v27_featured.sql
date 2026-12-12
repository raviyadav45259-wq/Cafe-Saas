-- =====================================================================
-- Party Room Diary v27 — Featured / Sponsored Top Pick in Marketplace
-- Run this in Supabase Dashboard > SQL Editor
-- =====================================================================

create or replace function public.marketplace_cafes_view(
  p_city text default 'Surat',
  p_area text default null,
  p_date text default null
)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  out_list jsonb := '[]'::jsonb;
  r record;
  d jsonb;
  area_val text;
  city_val text;
  show_mp boolean;
  is_feat boolean;
  busy_arr jsonb;
  min_price numeric;
  max_price numeric;
begin
  for r in
    select c.id, c.name, c.phone, c.status, c.trial_ends, c.paid_until, d.data
    from cafes c
    left join cafe_data d on d.cafe_id = c.id
    where c.status in ('trial','active')
      and now() < coalesce(c.paid_until, c.trial_ends)
      and not exists (select 1 from admins a where a.user_id = c.id)
  loop
    d := coalesce(r.data, '{}'::jsonb);
    show_mp := coalesce((d->>'marketplace')::boolean, true);
    if not show_mp then
      continue;
    end if;

    city_val := coalesce(nullif(trim(d->>'city'), ''), 'Surat');
    area_val := coalesce(nullif(trim(d->>'area'), ''), 'Vesu');
    is_feat := coalesce((d->>'featured')::boolean, false);

    if p_city is not null and length(trim(p_city)) > 0 and lower(trim(p_city)) <> 'all' then
      if lower(city_val) <> lower(trim(p_city)) then
        continue;
      end if;
    end if;

    if p_area is not null and length(trim(p_area)) > 0 and lower(trim(p_area)) <> 'all' then
      if lower(area_val) <> lower(trim(p_area)) then
        continue;
      end if;
    end if;

    select
      coalesce(min(nullif((p->>'price')::numeric, 0)), 0),
      coalesce(max(nullif((p->>'price')::numeric, 0)), 0)
    into min_price, max_price
    from jsonb_array_elements(coalesce(d->'packages', '[]'::jsonb)) as p;

    select coalesce(jsonb_agg(jsonb_build_object(
      'date', b->>'date',
      'room', b->>'room',
      'start', (b->>'start')::int,
      'dur', (b->>'dur')::int
    )), '[]'::jsonb)
    into busy_arr
    from jsonb_array_elements(coalesce(d->'bookings', '[]'::jsonb)) as b
    where coalesce(b->>'status', 'confirmed') <> 'cancelled'
      and (p_date is null or length(trim(p_date)) = 0 or (b->>'date') = trim(p_date));

    out_list := out_list || jsonb_build_object(
      'id', r.id,
      'cafe', coalesce(nullif(trim(d->>'cafe'), ''), r.name, 'Party Cafe'),
      'city', city_val,
      'area', area_val,
      'featured', is_feat,
      'owner_wa', coalesce(nullif(trim(d->>'owner'), ''), r.phone, ''),
      'loc', coalesce(d->>'loc', ''),
      'rules', coalesce(d->>'rules', ''),
      'logo', coalesce(d->'rcp'->>'logo', ''),
      'addr', coalesce(d->'rcp'->>'addr', ''),
      'gallery', coalesce(d->'gallery', '[]'::jsonb),
      'rooms', coalesce(d->'rooms', '[]'::jsonb),
      'packages', coalesce(d->'packages', '[]'::jsonb),
      'addons', coalesce(d->'addons', '[]'::jsonb),
      'open_m', coalesce((d->>'openM')::int, 600),
      'close_m', coalesce((d->>'closeM')::int, 1380),
      'min_price', min_price,
      'max_price', max_price,
      'busy', busy_arr
    );
  end loop;

  return jsonb_build_object('ok', true, 'cafes', out_list);
end $$;

grant execute on function public.marketplace_cafes_view(text, text, text) to anon, authenticated;
