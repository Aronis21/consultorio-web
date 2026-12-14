-- =====================================================================
-- 03_funciones.sql
-- Funciones que la web pública puede usar SIN ver datos privados.
-- "security definer" = la función corre con permisos del dueño de la
-- base de datos, pero solo hace lo que está escrito aquí dentro.
-- =====================================================================

-- ---------------------------------------------------------------------
-- horas_disponibles(fecha): devuelve las horas libres de un día.
-- Una hora está libre si:
--   - ese día de la semana está activo en el horario,
--   - es al menos 2 horas en el futuro (hora de Paraguay),
--   - no hay un bloqueo para ese día u hora,
--   - no hay otra cita (pendiente o aprobada) a esa hora.
-- Cada cita dura 1 hora.
-- ---------------------------------------------------------------------
create or replace function horas_disponibles(p_fecha date)
returns setof time
language sql stable security definer
set search_path = public
as $$
  select h.momento::time
  from horario hr,
       generate_series(
         p_fecha + hr.hora_inicio,
         p_fecha + hr.hora_fin - interval '1 hour',
         interval '1 hour'
       ) as h(momento)
  where hr.dia = extract(dow from p_fecha)
    and hr.activo
    and h.momento > (now() at time zone 'America/Asuncion') + interval '2 hours'
    and not exists (
      select 1 from bloqueos b
      where b.fecha = p_fecha and (b.hora is null or b.hora = h.momento::time)
    )
    and not exists (
      select 1 from citas c
      where c.fecha = p_fecha and c.hora = h.momento::time and c.estado <> 'rechazada'
    )
  order by 1;
$$;

-- ---------------------------------------------------------------------
-- dias_disponibles(desde, hasta): para cada día dice cuántas horas libres
-- tiene y si es día de trabajo. El calendario lo usa para pintar colores:
--   laborable = false            -> gris (no atiende ese día)
--   laborable = true, libres = 0 -> rojo (lleno)
--   libres > 0                   -> verde (disponible)
-- ---------------------------------------------------------------------
create or replace function dias_disponibles(p_desde date, p_hasta date)
returns table (fecha date, libres int, laborable boolean)
language sql stable security definer
set search_path = public
as $$
  select
    d::date,
    (select count(*) from horas_disponibles(d::date))::int,
    exists (select 1 from horario hr where hr.dia = extract(dow from d) and hr.activo)
      and not exists (select 1 from bloqueos b where b.fecha = d::date and b.hora is null)
      and d::date >= (now() at time zone 'America/Asuncion')::date
  from generate_series(p_desde, least(p_hasta, p_desde + 62), interval '1 day') as d;
$$;

-- ---------------------------------------------------------------------
-- reservar_cita(...): guarda una solicitud de cita.
--   1. Revisa que la hora siga libre.
--   2. Busca al paciente por cédula; si no existe, lo crea.
--   3. Crea la cita como "pendiente".
-- No cambia los datos de un paciente que ya existe, para que nadie pueda
-- modificar la ficha de otra persona escribiendo su cédula.
-- ---------------------------------------------------------------------
create or replace function reservar_cita(
  p_fecha               date,
  p_hora                time,
  p_modalidad           text,
  p_tipo                text,
  p_nombre              text,
  p_cedula              text,
  p_telefono            text,
  p_email               text,
  p_fecha_nacimiento    date,
  p_sexo                text,
  p_diagnostico_previo  text,
  p_referido_por        text,
  p_motivo              text
)
returns text
language plpgsql security definer
set search_path = public
as $$
declare
  v_paciente bigint;
begin
  -- Validaciones mínimas
  if coalesce(trim(p_nombre), '') = '' or coalesce(trim(p_cedula), '') = ''
     or coalesce(trim(p_telefono), '') = '' then
    raise exception 'Faltan datos obligatorios (nombre, cédula o teléfono).';
  end if;

  if not exists (select 1 from horas_disponibles(p_fecha) as libre where libre = p_hora) then
    raise exception 'Ese horario ya no está disponible. Por favor elige otro.';
  end if;

  -- Paciente: buscar por cédula o crear uno nuevo
  select id into v_paciente from pacientes where cedula = trim(p_cedula);

  if v_paciente is null then
    insert into pacientes (cedula, nombre, telefono, email, fecha_nacimiento, sexo)
    values (trim(p_cedula), trim(p_nombre), trim(p_telefono),
            nullif(trim(p_email), ''), p_fecha_nacimiento, p_sexo)
    returning id into v_paciente;
  end if;

  -- Cita pendiente
  insert into citas (paciente_id, fecha, hora, modalidad, tipo, motivo,
                     diagnostico_previo, referido_por, contacto_telefono, contacto_email)
  values (v_paciente, p_fecha, p_hora, p_modalidad, p_tipo, p_motivo,
          nullif(trim(p_diagnostico_previo), ''), nullif(trim(p_referido_por), ''),
          trim(p_telefono), nullif(trim(p_email), ''));

  return 'ok';
end;
$$;

-- El público (anon) puede usar estas tres funciones y nada más.
grant execute on function horas_disponibles(date)       to anon, authenticated;
grant execute on function dias_disponibles(date, date)  to anon, authenticated;
grant execute on function reservar_cita(date, time, text, text, text, text, text, text,
                                        date, text, text, text, text) to anon, authenticated;
