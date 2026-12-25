-- Lagnotsava: full database and storage setup.
-- Paste into Supabase > SQL Editor and press Run. Safe to run more than once.

create table if not exists public.invitations (
  id              uuid primary key default gen_random_uuid(),
  slug            text unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  edit_token_hash text not null,                 -- sha-256 of the private edit key
  ip_hash         text not null default '',      -- salted hash, for rate limiting only
  draft           jsonb not null,                -- what the couple is editing
  published       jsonb,                         -- what guests see; null until generated
  og_image        text,                          -- storage path of the link-preview image
  published_at    timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table if not exists public.rsvps (
  id            uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  name          text not null check (char_length(name) between 1 and 80),
  phone         text not null default '' check (char_length(phone) <= 20),
  attending     text not null check (attending in ('yes', 'no', 'maybe')),
  guests        integer not null default 1 check (guests between 0 and 20),
  ip_hash       text not null default '',
  created_at    timestamptz not null default now()
);

create index if not exists rsvps_invitation_idx on public.rsvps (invitation_id, created_at desc);
create index if not exists invitations_ip_idx on public.invitations (ip_hash, created_at);

create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists invitations_touch on public.invitations;
create trigger invitations_touch before update on public.invitations
  for each row execute function public.touch_updated_at();

-- Row-level security is on and there are deliberately NO policies: browsers
-- cannot read or write these tables. Only the app server can, using the
-- service role key, after it has checked the edit key.
alter table public.invitations enable row level security;
alter table public.rsvps enable row level security;
revoke all on public.invitations, public.rsvps from anon, authenticated;
grant all on public.invitations, public.rsvps to service_role;

-- Photos: anyone with the exact URL can view; uploads need a signed URL.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('invitation-photos', 'invitation-photos', true, 5242880, array['image/jpeg'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
