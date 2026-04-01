create extension if not exists pgcrypto;

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  symbol text not null unique,
  name text not null,
  exchange text not null,
  sector text,
  industry text,
  country text,
  market_cap numeric,
  revenue_ttm numeric,
  price numeric,
  currency text,
  description text,
  website text,
  image text,
  ceo text,
  full_time_employees numeric,
  impact_social text,
  impact_environmental text,
  management_notes text,
  pending_catalyst text,
  reason_to_buy text[] default '{}',
  analyst_rating_summary text,
  analyst_upside_pct numeric,
  insider_buy_value_6m numeric,
  revenue_growth_yoy numeric,
  ev_to_sales numeric,
  score_total numeric,
  score_impact numeric,
  score_multiples numeric,
  score_growth numeric,
  score_management numeric,
  score_insider numeric,
  score_analyst numeric,
  score_catalyst numeric,
  score_reason numeric,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists companies_score_idx on public.companies (score_total desc);
create index if not exists companies_sector_idx on public.companies (sector);
create index if not exists companies_reason_idx on public.companies using gin (reason_to_buy);

create table if not exists public.update_log (
  id uuid primary key default gen_random_uuid(),
  source text not null,
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.companies enable row level security;
alter table public.update_log enable row level security;

create policy "Public can read companies"
  on public.companies for select
  using (true);

create policy "Public can read update logs"
  on public.update_log for select
  using (true);
