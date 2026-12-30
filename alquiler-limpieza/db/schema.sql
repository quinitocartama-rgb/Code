-- Base de datos de reservas. Se puede ejecutar más de una vez.
create extension if not exists btree_gist;

create table if not exists unidades (
  id text primary key,
  maquina text not null,
  activa boolean not null default true
);

create table if not exists reservas (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique,
  unidad text not null references unidades(id),
  inicio timestamp not null,           -- hora de Málaga
  fin timestamp not null,
  libre_desde timestamp not null,      -- fin + margen de revisión
  estado text not null check (estado in ('pendiente','confirmada','entregada','devuelta','cancelada','caducada','bloqueo')),
  nombre text not null default '',
  telefono text not null default '',
  entrega boolean not null default false,
  direccion text not null default '',
  total integer not null default 0,    -- euros
  pagado boolean not null default false,
  pagado_en timestamp,
  fianza integer not null default 0,
  fianza_estado text not null default 'no' check (fianza_estado in ('no','recibida','devuelta','retenida')),
  notas text not null default '',
  expira timestamp,
  creada timestamp not null,
  check (inicio < fin and fin <= libre_desde),
  -- La garantía contra la reserva doble: dos reservas vivas de la misma unidad no pueden solaparse.
  constraint sin_solapes exclude using gist (unidad with =, tsrange(inicio, libre_desde) with &&)
    where (estado in ('pendiente','confirmada','entregada','bloqueo'))
);
create index if not exists reservas_inicio on reservas (inicio);

-- Para frenar abusos: intentos de acceso al panel y reservas por conexión.
create table if not exists intentos (tipo text not null, ip text not null, momento timestamptz not null default now());
create index if not exists intentos_busqueda on intentos (tipo, ip, momento);

-- Supabase publica las tablas por su API. Con esto y sin políticas, nadie entra por ahí.
alter table unidades enable row level security;
alter table reservas enable row level security;
alter table intentos enable row level security;

insert into unidades (id, maquina)
select p.prefijo || '-' || n, p.maquina
from (values ('SOF','limpiadora-sofas'), ('TAP','limpiadora-tapicerias'), ('HID','hidrolimpiadora')) as p(prefijo, maquina), generate_series(1, 5) n
on conflict do nothing;
