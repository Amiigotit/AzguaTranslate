create table public.usage (
  id text primary key,
  used integer not null
);
alter table public.usage enable row level security; -- tanpa policy: browser tidak bisa mengakses
revoke all on public.usage from anon, authenticated;
grant select, insert, update on public.usage to service_role;

create function public.take_usage(p_id text, p_amount integer, p_max integer)
returns boolean language plpgsql set search_path = '' as $$
begin
  insert into public.usage as u (id, used) values (p_id, p_amount)
  on conflict (id) do update set used = u.used + p_amount where u.used + p_amount <= p_max;
  return found;
end $$;
revoke execute on function public.take_usage(text, integer, integer) from public, anon, authenticated;
grant execute on function public.take_usage(text, integer, integer) to service_role;
