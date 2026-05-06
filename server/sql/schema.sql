create table if not exists categories (
  id text primary key,
  name text not null,
  icon text not null
);

create table if not exists products (
  id serial primary key,
  title text not null,
  category_id text not null references categories(id),
  price integer not null,
  weight text not null,
  age_from_months integer not null,
  description text not null,
  accent text not null
);

create table if not exists orders (
  id bigserial primary key,
  full_name text not null,
  phone text not null,
  address text not null,
  comment text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists order_items (
  id bigserial primary key,
  order_id bigint not null references orders(id) on delete cascade,
  product_id integer not null references products(id),
  qty integer not null,
  price integer not null
);
