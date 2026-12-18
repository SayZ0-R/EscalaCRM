-- Execute uma vez no editor SQL do projeto. O acesso passa exclusivamente pela API.
create table if not exists public.escala_workspaces (
 owner uuid primary key references auth.users(id) on delete cascade,
 version bigint not null default 0,
 body jsonb not null
);
alter table public.escala_workspaces enable row level security;
revoke all on public.escala_workspaces from public, anon, authenticated;
grant select, insert, update on public.escala_workspaces to service_role;
