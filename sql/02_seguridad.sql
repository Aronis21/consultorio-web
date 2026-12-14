-- =====================================================================
-- 02_seguridad.sql
-- Decide QUIÉN puede ver o cambiar cada tabla.
-- En Supabase hay dos tipos de visitantes:
--   anon          = cualquier persona que entra a la web (sin login)
--   authenticated = alguien que inició sesión (la doctora)
-- =====================================================================

-- 1) Encender la seguridad por filas (RLS) en todas las tablas.
--    Con RLS encendido, NADIE puede leer ni escribir hasta que
--    una "política" lo permita.
alter table horario        enable row level security;
alter table bloqueos       enable row level security;
alter table pacientes      enable row level security;
alter table citas          enable row level security;
alter table notas          enable row level security;
alter table publicaciones  enable row level security;

-- 2) La doctora (usuario con sesión iniciada) puede hacer todo.
create policy doctora_horario       on horario       for all to authenticated using (true) with check (true);
create policy doctora_bloqueos      on bloqueos      for all to authenticated using (true) with check (true);
create policy doctora_pacientes     on pacientes     for all to authenticated using (true) with check (true);
create policy doctora_citas         on citas         for all to authenticated using (true) with check (true);
create policy doctora_notas         on notas         for all to authenticated using (true) with check (true);
create policy doctora_publicaciones on publicaciones for all to authenticated using (true) with check (true);

-- 3) El público solo puede LEER las publicaciones que están publicadas.
--    No puede ver pacientes, citas, notas ni bloqueos.
create policy publico_lee_publicaciones on publicaciones
  for select to anon using (publicada = true);

-- 4) Permisos básicos de acceso a las tablas (RLS sigue filtrando encima).
grant select on publicaciones to anon;
grant all on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- IMPORTANTE: como "authenticated" puede hacer todo, en Supabase hay que
-- DESACTIVAR el registro de usuarios nuevos (Authentication > Sign In / Providers
-- > "Allow new users to sign up" apagado). Así la única cuenta es la de la doctora.
