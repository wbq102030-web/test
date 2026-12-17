create table if not exists activation_codes (
  code_hash text primary key,
  order_id text not null,
  status text not null default 'unused' check (status in ('unused', 'redeemed', 'revoked')),
  created_at timestamptz not null default now(),
  redeemed_at timestamptz,
  unique (order_id)
);

create index if not exists activation_codes_status_created_idx
  on activation_codes (status, created_at desc);
