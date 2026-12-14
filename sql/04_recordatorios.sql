-- =====================================================================
-- 04_recordatorios.sql
-- Programa un aviso automático todos los días a las 9:00 a. m. de Paraguay
-- (12:00 UTC). Llama a la función "avisos", que manda el recordatorio a
-- los pacientes con cita aprobada para mañana.
-- Antes de ejecutarlo cambia TU-PROYECTO y TU-CLAVE-SECRETA.
-- =====================================================================

create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule(
  'recordatorio-diario',   -- nombre de la tarea
  '0 12 * * *',            -- minuto hora día mes día_semana (12:00 UTC)
  $$
  select net.http_post(
    url     := 'https://TU-PROYECTO.supabase.co/functions/v1/avisos',
    headers := '{"Content-Type": "application/json", "x-clave-avisos": "TU-CLAVE-SECRETA"}'::jsonb,
    body    := '{"tipo": "recordatorio"}'::jsonb
  );
  $$
);

-- Para ver las tareas programadas:   select * from cron.job;
-- Para borrar esta tarea:            select cron.unschedule('recordatorio-diario');
