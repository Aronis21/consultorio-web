-- =====================================================================
-- 01_tablas.sql
-- Crea las tablas donde se guarda toda la información de la web.
-- Se ejecuta UNA sola vez en Supabase > SQL Editor.
-- =====================================================================

-- ---------------------------------------------------------------------
-- HORARIO: los días y horas en que la doctora atiende.
-- Una fila por día de la semana (0 = domingo, 1 = lunes ... 6 = sábado).
-- ---------------------------------------------------------------------
create table horario (
  dia          smallint primary key check (dia between 0 and 6),
  activo       boolean  not null default false,   -- ¿atiende ese día?
  hora_inicio  time     not null default '09:00', -- primera cita
  hora_fin     time     not null default '17:00'  -- hora en que termina
);

-- Horario inicial: lunes a viernes de 9:00 a 17:00. Se cambia desde el panel.
insert into horario (dia, activo) values
  (0, false), (1, true), (2, true), (3, true), (4, true), (5, true), (6, false);

-- ---------------------------------------------------------------------
-- BLOQUEOS: días u horas en que NO se puede reservar (vacaciones, etc.).
-- Si "hora" está vacía, se bloquea el día completo.
-- ---------------------------------------------------------------------
create table bloqueos (
  id      bigint generated always as identity primary key,
  fecha   date not null,
  hora    time,
  motivo  text,
  creado  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- PACIENTES: una fila por persona. La cédula es única.
-- "codigo" es el código interno de historia clínica (PSI-0001, PSI-0002...).
-- ---------------------------------------------------------------------
create sequence pacientes_codigo_seq;

create table pacientes (
  id                  bigint generated always as identity primary key,
  codigo              text not null unique
                      default 'PSI-' || lpad(nextval('pacientes_codigo_seq')::text, 4, '0'),
  cedula              text not null unique,
  nombre              text not null,
  telefono            text not null,
  email               text,
  fecha_nacimiento    date,
  sexo                text,
  diagnostico_actual  text,   -- lo llena la doctora
  plan                text,   -- plan o próximos pasos
  creado              timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- CITAS: cada solicitud de cita. Empieza "pendiente" y la doctora
-- la cambia a "aprobada" o "rechazada" desde su panel.
-- ---------------------------------------------------------------------
create table citas (
  id                    bigint generated always as identity primary key,
  paciente_id           bigint not null references pacientes(id),
  fecha                 date not null,
  hora                  time not null,
  modalidad             text not null check (modalidad in ('presencial', 'virtual')),
  tipo                  text not null check (tipo in ('primera', 'seguimiento')),
  motivo                text,
  diagnostico_previo    text,
  referido_por          text,
  contacto_telefono     text,  -- teléfono que escribió al reservar
  contacto_email        text,  -- correo que escribió al reservar
  estado                text not null default 'pendiente'
                        check (estado in ('pendiente', 'aprobada', 'rechazada')),
  enlace_virtual        text,  -- enlace de la videollamada (si es virtual)
  recordatorio_enviado  boolean not null default false,
  creado                timestamptz not null default now()
);

-- Evita que dos citas activas ocupen el mismo día y hora.
-- (Las rechazadas no cuentan, así ese horario vuelve a quedar libre.)
create unique index citas_un_turno on citas (fecha, hora) where estado <> 'rechazada';

-- ---------------------------------------------------------------------
-- NOTAS: notas de sesión de la historia clínica.
-- ---------------------------------------------------------------------
create table notas (
  id           bigint generated always as identity primary key,
  paciente_id  bigint not null references pacientes(id) on delete cascade,
  fecha        date not null default current_date,
  texto        text not null,
  creado       timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- PUBLICACIONES: artículos y frases del blog.
-- Solo las que tienen publicada = true se ven en la web.
-- ---------------------------------------------------------------------
create table publicaciones (
  id          bigint generated always as identity primary key,
  slug        text not null unique,   -- nombre para la dirección: "dormir-mejor"
  titulo      text not null,
  tipo        text not null default 'articulo' check (tipo in ('articulo', 'frase')),
  categoria   text,
  resumen     text,
  contenido   text,
  imagen_url  text,
  destacado   boolean not null default false,
  publicada   boolean not null default false,
  fecha       date not null default current_date
);
