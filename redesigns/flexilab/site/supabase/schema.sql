-- Company OS database (Supabase / Postgres). Accessed only from the server with the service-role key.
create table if not exists public.os_records (
  collection text not null,
  id text not null,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by text,
  primary key (collection, id)
);
create index if not exists os_records_collection_idx on public.os_records (collection, created_at);

create table if not exists public.bookings (
  id bigint generated always as identity primary key,
  start timestamptz not null,
  "end" timestamptz not null,
  name text not null,
  email text not null,
  company text,
  phone text,
  note text,
  event_id text,
  created_at timestamptz not null default now()
);

-- RLS on, no policies: the public anon key can read or write nothing.
alter table public.os_records enable row level security;
alter table public.bookings enable row level security;
