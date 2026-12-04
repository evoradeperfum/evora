-- Evora sequential order numbers. Run this in the Supabase SQL editor (once).
-- Every new order gets EV-YYYY-NNNN in order (EV-2026-0001, EV-2026-0002, …).
-- The number is assigned by the database (a sequence + a DEFAULT on
-- orders.order_no), so two simultaneous orders can never collide and the
-- client never invents a number. Existing orders keep their old EV-XXXXXX
-- numbers — the new format is distinct, so the sequence starts at 1.
-- The anon fallback insert also gets a sequential number: it first calls
-- reserve_evora_order_no() (a security-definer function), because the anon
-- role cannot read the assigned number back (no SELECT policy on orders).

create sequence if not exists public.evora_order_seq start with 1;

create or replace function public.next_evora_order_no()
returns text
language sql
volatile
as $$
  select 'EV-' || to_char(current_date, 'YYYY') || '-' || lpad(nextval('public.evora_order_seq')::text, 4, '0');
$$;

-- Reserve the next number (for the anon fallback path only).
create or replace function public.reserve_evora_order_no()
returns text
language sql
security definer
set search_path = public
as $$
  select public.next_evora_order_no();
$$;

-- Every insert that omits order_no gets a sequential number automatically.
alter table public.orders alter column order_no set default public.next_evora_order_no();

-- Grants so the anon fallback insert can use the default, and so the
-- anon client can call the reserve function.
grant usage, select on sequence public.evora_order_seq to anon, authenticated;
grant execute on function public.next_evora_order_no() to anon, authenticated;
grant execute on function public.reserve_evora_order_no() to anon, authenticated;
