create table public.messages (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 50),
  content text not null check (char_length(content) between 1 and 500),
  created_at timestamptz not null default now()
);

alter table public.messages enable row level security;

-- 專案建立時沒勾「自動開放新表給 API」，所以要手動授權
grant select, insert on public.messages to anon;

create policy "anon can read messages"
  on public.messages for select
  to anon
  using (true);

create policy "anon can insert messages"
  on public.messages for insert
  to anon
  with check (
    char_length(name) between 1 and 50
    and char_length(content) between 1 and 500
  );
