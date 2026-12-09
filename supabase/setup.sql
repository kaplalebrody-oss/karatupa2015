-- DATABASE SENSUS KARATUPA 2015

create table if not exists public.anggota (
    id uuid primary key default gen_random_uuid(),
    nama_lengkap text not null,
    domisili text not null,
    pekerjaan text not null,
    status_pernikahan text not null,
    nomor_whatsapp text not null,
    tanggal_daftar timestamptz default now()
);

-- Aktifkan keamanan database
alter table public.anggota
enable row level security;

-- Izinkan pengiriman data sensus
grant insert on public.anggota to anon;
grant usage on schema public to anon;

create policy "Izinkan pengiriman sensus"
on public.anggota
for insert
to anon
with check (
    length(trim(nama_lengkap)) > 0
    and length(trim(domisili)) > 0
    and length(trim(nomor_whatsapp)) > 0
);
