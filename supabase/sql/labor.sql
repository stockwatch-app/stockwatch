-- Stockwatch: labor cost, for prime cost (food + labor) on Decisions > Month end. Run after square.sql.
-- Two sources, both owner-only:
--   'square'  hours and pay per day from Square timecards, written by the "square" Supabase function
--   'manual'  the month's total labor typed by the owner (from payroll), stored on the 1st of the month;
--             when present it replaces Square's total for that month
-- Safe to run more than once.

create table if not exists public.labor_days (
  business_id uuid not null references public.businesses(id) on delete cascade,
  day date not null,
  source text not null check (source in ('square', 'manual')),
  hours numeric not null default 0 check (hours >= 0),
  cost numeric not null default 0 check (cost >= 0),
  no_rate_hours numeric not null default 0 check (no_rate_hours >= 0), -- timecards with no pay rate in Square
  updated_at timestamptz not null default now(),
  primary key (business_id, day, source)
);
alter table public.labor_days enable row level security;

drop policy if exists "owner reads labor" on public.labor_days;
create policy "owner reads labor" on public.labor_days for select to authenticated
  using (public.sw_is_owner(business_id));
drop policy if exists "owner enters labor" on public.labor_days;
create policy "owner enters labor" on public.labor_days for insert to authenticated
  with check (public.sw_is_owner(business_id) and source = 'manual');
drop policy if exists "owner changes labor" on public.labor_days;
create policy "owner changes labor" on public.labor_days for update to authenticated
  using (public.sw_is_owner(business_id) and source = 'manual')
  with check (public.sw_is_owner(business_id) and source = 'manual');
drop policy if exists "owner removes labor" on public.labor_days;
create policy "owner removes labor" on public.labor_days for delete to authenticated
  using (public.sw_is_owner(business_id) and source = 'manual');

revoke all on public.labor_days from anon;
grant select, insert, update, delete on public.labor_days to authenticated;

-- Why Square labor isn't coming in ('reconnect' = the connection was made before Stockwatch asked
-- to read timecards). Readable only through sw_labor_note, like the rest of the connection.
alter table public.square_connections add column if not exists labor_error text;

create or replace function public.sw_labor_note(b uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare c record;
begin
  if not public.sw_is_owner(b) then raise exception 'Only the owner can see labor' using errcode = '42501'; end if;
  select labor_error, created_at into c from square_connections where business_id = b;
  return jsonb_build_object('square', c.created_at is not null, 'error', c.labor_error);
end $$;
revoke all on function public.sw_labor_note(uuid) from public, anon;
grant execute on function public.sw_labor_note(uuid) to authenticated;
