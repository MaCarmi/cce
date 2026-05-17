-- Tabella utenti
create table if not exists users (
  id serial primary key,
  name text not null
);

-- Inserimento utenti di test
insert into users (name) values
  ('Enzo'),
  ('Blaise'),
  ('Theo'),
  ('Gianluca'),
  ('Rosario')
on conflict do nothing;

-- Tabella transazioni
create table if not exists transactions (
  id serial primary key,
  amount numeric(12, 2) not null check (amount > 0),
  type text not null check (type in ('entrata', 'uscita')),
  description text not null,
  user_id integer not null references users(id) on delete restrict,
  created_at timestamptz not null default now()
);

-- Tabella impostazioni
create table if not exists settings (
  id serial primary key,
  current_capital numeric(12, 2) not null default 0
);

-- Patrimonio iniziale (una sola riga)
insert into settings (current_capital) values (0)
on conflict do nothing;

-- Abilita Row Level Security (opzionale ma consigliato)
alter table users enable row level security;
alter table transactions enable row level security;
alter table settings enable row level security;

-- Policy permissive per accesso pubblico (adatta per app interna senza auth)
create policy "Accesso pubblico users" on users for all using (true) with check (true);
create policy "Accesso pubblico transactions" on transactions for all using (true) with check (true);
create policy "Accesso pubblico settings" on settings for all using (true) with check (true);

-- Indice per query ordinate per data
create index if not exists idx_transactions_created_at on transactions (created_at desc);
create index if not exists idx_transactions_user_id on transactions (user_id);
