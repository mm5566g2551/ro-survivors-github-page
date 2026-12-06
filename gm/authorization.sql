-- Candidate only: apply to isolated test database before production.
begin;
create schema if not exists ro_gm_private;
revoke all on schema ro_gm_private from public, anon, authenticated;
create table ro_gm_private.admins (
 user_id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null check (char_length(display_name) between 1 and 80),
 enabled boolean not null default true,
 created_at timestamptz not null default now()
);
create table ro_gm_private.audit (
 id bigint generated always as identity primary key,
 actor uuid not null,
 action text not null,
 target uuid,
 details jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
alter table ro_gm_private.admins enable row level security;
alter table ro_gm_private.audit enable row level security;
revoke all on all tables in schema ro_gm_private from public, anon, authenticated;
-- Only a trusted database operator may provision an administrator by verified auth UUID.
-- No username-based privilege grants, no browser service key.
commit;
