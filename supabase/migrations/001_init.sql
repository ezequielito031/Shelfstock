-- ShelfStock database. Run once in Supabase: Dashboard -> SQL Editor -> paste -> Run.
-- Privacy: no prices, sales, revenue or customer data are stored.

-- How an item gets ordered: the warehouse ordering gun, or a vendor's rep.
create table if not exists sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,                       -- "Warehouse (ordering gun)", "Dairy vendor"
  method text not null check (method in ('gun', 'vendor')),
  order_days text default '',               -- e.g. 'Mon,Thu' (optional)
  created_at timestamptz not null default now()
);

-- One row per variation (flavor/size) of a product, because that's what
-- gets scanned and ordered: "Yogurt, 32 oz" + "Strawberry".
create table if not exists items (
  id uuid primary key default gen_random_uuid(),
  name text not null,                       -- product
  variant text,                             -- flavor / size (optional)
  department text not null default 'Other', -- Dairy, Produce, Deli, Meat, Bread, Beverages, Chips & Snacks, Grocery, Frozen, Household, Health & Beauty
  aisle text,                               -- "Aisle 5", "Dairy wall": the list follows the walk
  unit text,                                -- case, box, sack
  source_id uuid references sources(id) on delete set null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists flags (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references items(id) on delete cascade,
  level text not null check (level in ('low', 'out')),
  qty_needed int check (qty_needed between 1 and 999),
  note text,
  status text not null default 'open' check (status in ('open', 'ordered', 'received', 'cancelled')),
  created_at timestamptz not null default now(),
  ordered_at timestamptz,
  received_at timestamptz
);

-- Only one active (open or ordered) flag per item, enforced by the database.
create unique index if not exists one_active_flag_per_item
  on flags (item_id) where status in ('open', 'ordered');

-- Row Level Security on, with no policies: the public "anon" key can read
-- nothing. Only our server (service role key) can access the tables.
alter table sources enable row level security;
alter table items enable row level security;
alter table flags enable row level security;
