create table public.history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  source_lang text not null,
  target_lang text not null,
  source_text text not null check (char_length(source_text) <= 500),
  translated_text text not null,
  created_at timestamptz not null default now()
);
alter table public.history enable row level security;
revoke all on public.history from anon, authenticated;
grant select, insert, delete on public.history to authenticated;
create policy "baca milik sendiri" on public.history for select to authenticated using ((select auth.uid()) = user_id);
create policy "tambah milik sendiri" on public.history for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "hapus milik sendiri" on public.history for delete to authenticated using ((select auth.uid()) = user_id);

create table public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  source_lang text not null,
  target_lang text not null,
  source_text text not null check (char_length(source_text) <= 500),
  translated_text text not null,
  created_at timestamptz not null default now()
);
alter table public.favorites enable row level security;
revoke all on public.favorites from anon, authenticated;
grant select, insert, delete on public.favorites to authenticated;
create policy "baca milik sendiri" on public.favorites for select to authenticated using ((select auth.uid()) = user_id);
create policy "tambah milik sendiri" on public.favorites for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "hapus milik sendiri" on public.favorites for delete to authenticated using ((select auth.uid()) = user_id);

create table public.glossary (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  source_lang text not null,
  target_lang text not null,
  term text not null check (char_length(term) between 1 and 100),
  meaning text not null check (char_length(meaning) between 1 and 200),
  created_at timestamptz not null default now()
);
alter table public.glossary enable row level security;
revoke all on public.glossary from anon, authenticated;
grant select, insert, delete on public.glossary to authenticated;
create policy "baca milik sendiri" on public.glossary for select to authenticated using ((select auth.uid()) = user_id);
create policy "tambah milik sendiri" on public.glossary for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "hapus milik sendiri" on public.glossary for delete to authenticated using ((select auth.uid()) = user_id);