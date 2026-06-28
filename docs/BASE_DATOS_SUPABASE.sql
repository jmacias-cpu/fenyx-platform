create table doctors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text unique not null,
  specialty text,
  created_at timestamp default now()
);

create table patients (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid references doctors(id),
  full_name text not null,
  identification text,
  birth_date date,
  phone text,
  email text,
  specialty text,
  created_at timestamp default now()
);

create table patient_consents (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references patients(id),
  patient_full_name text not null,
  patient_identification text not null,
  patient_phone text not null,
  consent_version text not null,
  message_sent text not null,
  response_received text,
  status text not null default 'PENDIENTE',
  channel text not null default 'WHATSAPP',
  sent_at timestamp default now(),
  responded_at timestamp,
  pdf_url text,
  created_by_doctor_id uuid references doctors(id),
  created_at timestamp default now()
);

insert into doctors (name, email, specialty)
values ('Dra. Juleidy', 'demo@fenyx.local', 'Odontología');

insert into patients (doctor_id, full_name, identification, phone, specialty)
select id, 'Paciente prueba', '0000000000', '+593997804554', 'Odontología'
from doctors
where email = 'demo@fenyx.local';
