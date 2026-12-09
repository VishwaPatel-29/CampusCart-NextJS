-- CampusCart Supabase PostgreSQL Schema
-- Run this script inside the Supabase SQL Editor

create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  price numeric(10, 2) not null default 0 check (price >= 0),
  category text not null,
  condition text not null,
  image_url text default '',
  listing_type text not null default 'For Sale' check (listing_type in ('For Sale', 'Free', 'Exchange')),
  status text not null default 'Available' check (status in ('Available', 'Reserved', 'Sold')),
  seller_name text not null default 'Campus Student',
  seller_email text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  buyer_name text not null,
  buyer_email text not null,
  message text not null,
  offer_price numeric(10, 2) check (offer_price is null or offer_price > 0),
  status text not null default 'Pending' check (status in ('Pending', 'Accepted', 'Rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_email text not null,
  created_at timestamptz not null default now(),
  unique (product_id, user_email)
);

create index if not exists idx_products_status on public.products (status);
create index if not exists idx_products_category on public.products (category);
create index if not exists idx_products_created_at on public.products (created_at desc);
create index if not exists idx_enquiries_product_id on public.enquiries (product_id);
create index if not exists idx_favorites_user_email on public.favorites (user_email);
