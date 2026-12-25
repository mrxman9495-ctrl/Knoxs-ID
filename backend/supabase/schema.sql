-- Knox ID backend schema (Supabase / PostgreSQL)
-- Own digital ID wallet only. NOT a government app.
-- Never store government passwords, OTPs, Absher/Iqama credentials,
-- or full official ID numbers here. Sensitive card details must be
-- encrypted on the phone first and saved only as encrypted_payload.

create extension if not exists pgcrypto;

-- 1) Profile: one row per signed-in user
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2) Wallet cards: user's own cards (membership, loyalty, business, custom)
create table if not exists public.wallet_cards (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  card_type text not null default 'custom'
    check (card_type in ('custom','membership','loyalty','business','other')),
  title text not null check (char_length(title) between 1 and 80),
  issuer_name text not null default '' check (char_length(issuer_name) <= 80),
  masked_hint text not null default '' check (char_length(masked_hint) <= 12),
  -- Client-side encrypted details (AES-GCM on device). Server never sees plain text.
  encrypted_payload text,
  color text not null default '#111827',
  is_favorite boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists wallet_cards_owner_idx
  on public.wallet_cards (owner_id, sort_order, created_at desc);

-- 3) Documents: metadata only, file itself goes to private Storage bucket
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  storage_path text not null,
  mime_type text not null default 'image/jpeg',
  size_bytes bigint not null default 0 check (size_bytes >= 0),
  created_at timestamptz not null default now()
);
create index if not exists documents_owner_idx
  on public.documents (owner_id, created_at desc);

-- 4) Share links: user shares own contact card by QR/link, expires, revocable
create table if not exists public.share_links (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  token_hash text not null unique,
  label text not null default '',
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists share_links_owner_idx
  on public.share_links (owner_id, created_at desc);

-- 5) Audit log: own account activity only
create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  owner_id uuid not null references auth.users (id) on delete cascade,
  action text not null,
  created_at timestamptz not null default now()
);

-- updated_at trigger
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
drop trigger if exists wallet_cards_touch on public.wallet_cards;
create trigger wallet_cards_touch before update on public.wallet_cards
  for each row execute function public.touch_updated_at();

-- Auto-create profile on sign up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Row Level Security: every user sees ONLY own rows
alter table public.profiles enable row level security;
alter table public.wallet_cards enable row level security;
alter table public.documents enable row level security;
alter table public.share_links enable row level security;
alter table public.audit_log enable row level security;

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "own cards" on public.wallet_cards;
create policy "own cards" on public.wallet_cards
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists "own documents" on public.documents;
create policy "own documents" on public.documents
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists "own share links" on public.share_links;
create policy "own share links" on public.share_links
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists "own audit read" on public.audit_log;
create policy "own audit read" on public.audit_log
  for select using (auth.uid() = owner_id);
drop policy if exists "own audit insert" on public.audit_log;
create policy "own audit insert" on public.audit_log
  for insert with check (auth.uid() = owner_id);
