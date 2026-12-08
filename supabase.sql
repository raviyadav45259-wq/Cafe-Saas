create table public.cafes(id uuid primary key references auth.users on delete cascade,name text,phone text,status text not null default 'trial',trial_ends timestamptz not null default now()+interval '10 days',paid_until timestamptz,created_at timestamptz default now());
create table public.cafe_data(cafe_id uuid primary key references public.cafes on delete cascade,data jsonb not null default '{}',updated_at timestamptz default now());
create table public.admins(user_id uuid primary key references auth.users on delete cascade);
alter table public.cafes enable row level security;
alter table public.cafe_data enable row level security;
alter table public.admins enable row level security;
create function public.has_access() returns boolean language sql security definer stable set search_path=public as $$
 select exists(select 1 from cafes c where c.id=auth.uid() and c.status in ('trial','active') and now()<coalesce(c.paid_until,c.trial_ends)) $$;
create policy own_cafe on public.cafes for select using (id=auth.uid());
create policy data_sel on public.cafe_data for select using (cafe_id=auth.uid() and public.has_access());
create policy data_ins on public.cafe_data for insert with check (cafe_id=auth.uid() and public.has_access());
create policy data_upd on public.cafe_data for update using (cafe_id=auth.uid() and public.has_access()) with check (cafe_id=auth.uid() and public.has_access());
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into cafes(id,name,phone) values(new.id,coalesce(new.raw_user_meta_data->>'cafe_name','Cafe'),new.raw_user_meta_data->>'phone'); return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
create function public.admin_list() returns table(id uuid,name text,phone text,email text,status text,trial_ends timestamptz,paid_until timestamptz,created_at timestamptz) language sql security definer set search_path=public as $$
 select c.id,c.name,c.phone,u.email::text,c.status,c.trial_ends,c.paid_until,c.created_at from cafes c join auth.users u on u.id=c.id
 where exists(select 1 from admins a where a.user_id=auth.uid()) order by c.created_at desc $$;
create function public.admin_set(p_cafe uuid,p_status text,p_days int default 0) returns void language plpgsql security definer set search_path=public as $$
begin if not exists(select 1 from admins where user_id=auth.uid()) then raise exception 'not allowed'; end if;
 update cafes set status=p_status,paid_until=case when p_days>0 then greatest(now(),coalesce(paid_until,trial_ends))+make_interval(days=>p_days) else paid_until end where id=p_cafe; end $$;
revoke all on function public.has_access(),public.admin_list(),public.admin_set(uuid,text,int) from public,anon;
grant execute on function public.has_access(),public.admin_list(),public.admin_set(uuid,text,int) to authenticated;

create extension if not exists pgcrypto with schema extensions;
create function public.admin_set_password(p_cafe uuid,p_password text) returns void language plpgsql security definer set search_path=public,extensions as $$
begin if not exists(select 1 from admins where user_id=auth.uid()) then raise exception 'not allowed'; end if;
 if length(p_password)<8 then raise exception 'password too short'; end if;
 update auth.users set encrypted_password=crypt(p_password,gen_salt('bf')),updated_at=now() where id=p_cafe; end $$;
revoke all on function public.admin_set_password(uuid,text) from public,anon;
grant execute on function public.admin_set_password(uuid,text) to authenticated;
