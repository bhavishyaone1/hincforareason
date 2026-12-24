-- ============================================================================
-- HINC Store — Supabase Postgres Schema (WhatsApp Checkout + RLS)
-- Free tier compatible · No backend server required
-- Money is stored as integer whole paise (₹1 = 100 paise).
-- Stock is tracked per variant (product_variants).
-- ============================================================================

create extension if not exists "pgcrypto";

-- ---------- ENUMS ----------
do $$ begin
  create type admin_role as enum ('owner', 'staff');
exception when duplicate_object then null; end $$;

do $$ begin
  create type order_status as enum (
    'new',
    'contacted',
    'payment_received',
    'packed',
    'shipped',
    'delivered',
    'cancelled'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type product_status as enum ('draft', 'published');
exception when duplicate_object then null; end $$;

do $$ begin
  create type coupon_type as enum ('percent', 'flat', 'free_shipping', 'first_order');
exception when duplicate_object then null; end $$;

do $$ begin
  create type review_status as enum ('pending', 'approved', 'hidden');
exception when duplicate_object then null; end $$;

-- ---------- READABLE ORDER NUMBER SEQUENCE ----------
create sequence if not exists public.hinc_order_number_seq start with 1042 increment by 1;

-- ---------- ADMIN USERS ----------
create table if not exists public.admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null,
  role admin_role not null default 'staff',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.admin_users
    where id = auth.uid() and active = true
  );
$$;

create or replace function public.is_owner()
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.admin_users
    where id = auth.uid() and role = 'owner' and active = true
  );
$$;

-- ---------- COLLECTIONS / DROPS ----------
create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  subtitle text,
  description text,
  banner_url text,
  drop_number text,
  launch_at timestamptz,
  is_featured boolean not null default false,
  status text not null default 'live' check (status in ('live', 'upcoming', 'archive')),
  created_at timestamptz not null default now()
);

-- ---------- PRODUCTS ----------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category text not null,
  collection_id uuid references public.collections(id) on delete set null,
  collection_label text not null default 'DROP 01',
  description text not null default '',
  fabric_care text not null default '',
  price_paise integer not null check (price_paise >= 0),
  sale_price_paise integer check (sale_price_paise is null or sale_price_paise >= 0),
  badge text,
  is_featured boolean not null default false,
  status product_status not null default 'draft',
  size_chart jsonb not null default '[]'::jsonb,
  seo_title text,
  seo_description text,
  video_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_status on public.products(status);
create index if not exists idx_products_category on public.products(category);
create index if not exists idx_products_collection on public.products(collection_id);

-- ---------- PRODUCT IMAGES ----------
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  alt text not null default '',
  sort_order integer not null default 0
);

-- ---------- PRODUCT VARIANTS ----------
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  size text not null,
  colour text not null default 'Obsidian',
  colour_hex text not null default '#0A0A0B',
  sku text unique not null,
  stock integer not null default 0 check (stock >= 0),
  unique (product_id, size, colour)
);

-- ---------- ORDERS (WHATSAPP CHECKOUT — INSERT-ONLY FOR PUBLIC) ----------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null default ('HINC-' || nextval('public.hinc_order_number_seq')::text),
  customer_name text not null check (char_length(customer_name) between 2 and 120),
  customer_phone text not null check (customer_phone ~ '^[0-9]{10}$'),
  customer_address text not null check (char_length(customer_address) between 5 and 320),
  customer_pincode text not null check (customer_pincode ~ '^[1-9][0-9]{5}$'),
  customer_note text check (customer_note is null or char_length(customer_note) <= 400),
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) > 0),
  total_paise integer not null check (total_paise >= 0),
  status order_status not null default 'new',
  stock_deducted boolean not null default false,
  internal_notes text check (internal_notes is null or char_length(internal_notes) <= 1000),
  tracking_number text,
  courier text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_created_at on public.orders(created_at desc);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_orders_phone on public.orders(customer_phone);

-- ---------- COUPONS ----------
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  type coupon_type not null,
  value integer not null default 0 check (value >= 0),
  min_order_paise integer not null default 0 check (min_order_paise >= 0),
  usage_limit integer,
  used_count integer not null default 0 check (used_count >= 0),
  active boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------- REVIEWS (NO PII PUBLIC VIEW) ----------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  customer_name text not null,
  customer_email text,
  rating integer not null check (rating between 1 and 5),
  title text,
  body text not null,
  photo_urls text[] not null default '{}',
  verified_purchase boolean not null default false,
  status review_status not null default 'pending',
  admin_reply text,
  created_at timestamptz not null default now()
);

create or replace view public.public_reviews as
  select id, product_id, customer_name, rating, title, body, photo_urls, verified_purchase, admin_reply, created_at
  from public.reviews
  where status = 'approved';

-- ---------- JOURNAL ARTICLES ----------
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  excerpt text not null default '',
  body text not null default '',
  cover_url text,
  tag text not null default 'LOOKBOOK',
  author text not null default 'HINC Studio',
  read_time text not null default '4 min read',
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------- WAITLIST & NEWSLETTER ----------
create table if not exists public.waitlist_entries (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products(id) on delete cascade,
  size text,
  email text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  created_at timestamptz not null default now()
);

-- ---------- SITE SETTINGS (NON-SECRET PUBLIC STOREFRONT CONFIG) ----------
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- ---------- PRIVATE SETTINGS (ADMIN ONLY — NEVER PUBLIC, E.G. WHATSAPP NUMBER) ----------
create table if not exists public.private_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Seed default non-secret WhatsApp message copy (safe to re-run)
-- Store the owner's WhatsApp number in server env `OWNER_WHATSAPP_NUMBER` or private_settings (never public!).
insert into public.site_settings (key, value)
values
  ('whatsapp_greeting', '"Hi HINC, I''d like to place an order."'::jsonb),
  ('whatsapp_shipping_note', '"(shipping to be confirmed)"'::jsonb)
on conflict (key) do nothing;

-- ---------- AUDIT LOG ----------
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  actor_email text not null,
  actor_role text not null,
  action text not null,
  target text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ---------- ATOMIC STOCK SYNC ON ORDER STATUS CHANGE ----------
-- Deducts stock ONLY when moving into `payment_received` (and stock_deducted is false).
-- Restores stock ONLY when moving into `cancelled` (and stock_deducted is true).
create or replace function public.admin_set_order_status(
  p_order_id uuid,
  p_new_status order_status
)
returns public.orders
language plpgsql
security definer
as $$
declare
  v_order public.orders;
  v_item jsonb;
  v_product_id uuid;
  v_size text;
  v_colour text;
  v_qty integer;
  v_should_deduct boolean;
  v_should_restore boolean;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: admin access required';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'Order not found';
  end if;

  v_should_deduct := (p_new_status = 'payment_received' and v_order.stock_deducted = false);
  v_should_restore := (p_new_status = 'cancelled' and v_order.stock_deducted = true);

  if v_should_deduct then
    for v_item in select * from jsonb_array_elements(v_order.items)
    loop
      v_size := v_item->>'size';
      v_colour := coalesce(v_item->>'colour', '');
      v_qty := greatest(0, coalesce((v_item->>'quantity')::integer, 0));

      begin
        v_product_id := (v_item->>'product_id')::uuid;
      exception when others then
        v_product_id := null;
      end;

      if v_product_id is not null and v_qty > 0 then
        update public.product_variants
        set stock = greatest(0, stock - v_qty)
        where product_id = v_product_id
          and size = v_size
          and (v_colour = '' or colour = v_colour);
      end if;
    end loop;

    update public.orders
    set status = p_new_status,
        stock_deducted = true,
        updated_at = now()
    where id = p_order_id
    returning * into v_order;

  elsif v_should_restore then
    for v_item in select * from jsonb_array_elements(v_order.items)
    loop
      v_size := v_item->>'size';
      v_colour := coalesce(v_item->>'colour', '');
      v_qty := greatest(0, coalesce((v_item->>'quantity')::integer, 0));

      begin
        v_product_id := (v_item->>'product_id')::uuid;
      exception when others then
        v_product_id := null;
      end;

      if v_product_id is not null and v_qty > 0 then
        update public.product_variants
        set stock = stock + v_qty
        where product_id = v_product_id
          and size = v_size
          and (v_colour = '' or colour = v_colour);
      end if;
    end loop;

    update public.orders
    set status = p_new_status,
        stock_deducted = false,
        updated_at = now()
    where id = p_order_id
    returning * into v_order;

  else
    update public.orders
    set status = p_new_status,
        updated_at = now()
    where id = p_order_id
    returning * into v_order;
  end if;

  return v_order;
end;
$$;

revoke execute on function public.admin_set_order_status(uuid, order_status) from public, anon;
grant execute on function public.admin_set_order_status(uuid, order_status) to authenticated;

-- ---------- PUBLIC ORDER PLACEMENT RPC (returns readable order_number safely without exposing SELECT) ----------
create or replace function public.place_whatsapp_order(
  p_customer_name text,
  p_customer_phone text,
  p_customer_address text,
  p_customer_pincode text,
  p_customer_note text,
  p_items jsonb,
  p_total_paise integer
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_order_number text;
  v_id uuid;
begin
  if p_customer_phone !~ '^[0-9]{10}$' then
    raise exception 'Phone must be 10 digits';
  end if;
  if p_customer_pincode !~ '^[1-9][0-9]{5}$' then
    raise exception 'Invalid pincode';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Order must contain at least one item';
  end if;
  if p_total_paise < 0 then
    raise exception 'Invalid order total';
  end if;

  insert into public.orders (
    customer_name,
    customer_phone,
    customer_address,
    customer_pincode,
    customer_note,
    items,
    total_paise,
    status,
    stock_deducted
  ) values (
    trim(p_customer_name),
    trim(p_customer_phone),
    trim(p_customer_address),
    trim(p_customer_pincode),
    nullif(trim(coalesce(p_customer_note, '')), ''),
    p_items,
    p_total_paise,
    'new',
    false
  )
  returning id, order_number into v_id, v_order_number;

  return jsonb_build_object('id', v_id, 'order_number', v_order_number);
end;
$$;

grant execute on function public.place_whatsapp_order(text, text, text, text, text, jsonb, integer) to anon, authenticated;

-- ---------- ROW LEVEL SECURITY ----------
alter table public.admin_users enable row level security;
alter table public.collections enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.orders enable row level security;
alter table public.coupons enable row level security;
alter table public.reviews enable row level security;
alter table public.articles enable row level security;
alter table public.waitlist_entries enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.site_settings enable row level security;
alter table public.private_settings enable row level security;
alter table public.audit_logs enable row level security;

-- Drop old policies cleanly when re-running
drop policy if exists "Public read collections" on public.collections;
drop policy if exists "Public read published products" on public.products;
drop policy if exists "Public read product images" on public.product_images;
drop policy if exists "Public read product variants" on public.product_variants;
drop policy if exists "Public insert orders only" on public.orders;
drop policy if exists "Admins read orders" on public.orders;
drop policy if exists "Admins update orders" on public.orders;
drop policy if exists "Admins delete orders" on public.orders;
drop policy if exists "Public read allowlisted site settings" on public.site_settings;

-- Public read access for storefront catalog & WhatsApp config
create policy "Public read collections" on public.collections for select using (true);
create policy "Public read published products" on public.products for select using (status = 'published' or public.is_admin());
create policy "Public read product images" on public.product_images for select using (
  exists (select 1 from public.products p where p.id = product_id and p.status = 'published') or public.is_admin()
);
create policy "Public read product variants" on public.product_variants for select using (
  exists (select 1 from public.products p where p.id = product_id and p.status = 'published') or public.is_admin()
);
create policy "Public read published articles" on public.articles for select using (published = true or public.is_admin());
create policy "Public read allowlisted site settings" on public.site_settings for select using (
  key in (
    'whatsapp_greeting',
    'whatsapp_shipping_note',
    'shop_details',
    'announcement_bar',
    'hero_content',
    'marquee_text',
    'social_links'
  ) or public.is_admin()
);
create policy "Owners manage private_settings" on public.private_settings for all using (public.is_owner()) with check (public.is_owner());

-- Public INSERT-ONLY on orders (NO public SELECT / UPDATE / DELETE!)
create policy "Public insert orders only" on public.orders for insert
  with check (status = 'new' and stock_deducted = false and internal_notes is null);
create policy "Admins read orders" on public.orders for select using (public.is_admin());
create policy "Admins update orders" on public.orders for update using (public.is_admin()) with check (public.is_admin());
create policy "Admins delete orders" on public.orders for delete using (public.is_admin());

-- Public submissions (reviews, waitlist, newsletter)
create policy "Admins read full reviews" on public.reviews for select using (public.is_admin());
create policy "Anyone can submit pending review" on public.reviews for insert
  with check (status = 'pending' and verified_purchase = false and admin_reply is null and rating between 1 and 5);
create policy "Anyone can join waitlist" on public.waitlist_entries for insert with check (char_length(email) <= 254);
create policy "Anyone can subscribe newsletter" on public.newsletter_subscribers for insert with check (char_length(email) <= 254);

-- Admin & Owner scoped policies
create policy "Admins read admin_users" on public.admin_users for select using (public.is_admin());
create policy "Owners write admin_users" on public.admin_users for all using (public.is_owner()) with check (public.is_owner());
create policy "Admins manage collections" on public.collections for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage products" on public.products for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage product_images" on public.product_images for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage product_variants" on public.product_variants for all using (public.is_admin()) with check (public.is_admin());
create policy "Owners manage coupons" on public.coupons for all using (public.is_owner()) with check (public.is_owner());
create policy "Admins read coupons" on public.coupons for select using (public.is_admin());
create policy "Admins update reviews" on public.reviews for update using (public.is_admin()) with check (public.is_admin());
create policy "Owners delete reviews" on public.reviews for delete using (public.is_owner());
create policy "Admins manage articles" on public.articles for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage site_settings" on public.site_settings for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins read waitlist" on public.waitlist_entries for select using (public.is_admin());
create policy "Admins read newsletter" on public.newsletter_subscribers for select using (public.is_admin());
create policy "Admins insert audit_logs" on public.audit_logs for insert with check (public.is_admin());
create policy "Owners read audit_logs" on public.audit_logs for select using (public.is_owner());

-- ---------- LEAST-PRIVILEGE TABLE GRANTS (REQUIRED FOR PUBLISHABLE KEYS) ----------
grant usage on schema public to anon, authenticated;

-- Public storefront read-only access (further filtered by RLS)
grant select on public.collections,
                public.products,
                public.product_images,
                public.product_variants,
                public.articles,
                public.site_settings,
                public.public_reviews
  to anon, authenticated;

-- Public submissions only (no public SELECT on reviews, waitlist, newsletter, or orders)
grant insert on public.reviews,
                public.waitlist_entries,
                public.newsletter_subscribers
  to anon, authenticated;

-- Lock down sensitive tables completely from anon (orders go through place_whatsapp_order RPC)
revoke all on public.orders,
              public.private_settings,
              public.admin_users,
              public.audit_logs,
              public.coupons
  from anon;

revoke select, update, delete on public.reviews,
                                 public.waitlist_entries,
                                 public.newsletter_subscribers
  from anon;

-- Authenticated admin operations (strictly gated by RLS policies above)
grant select, insert, update, delete on public.admin_users,
                                        public.collections,
                                        public.products,
                                        public.product_images,
                                        public.product_variants,
                                        public.orders,
                                        public.coupons,
                                        public.reviews,
                                        public.articles,
                                        public.waitlist_entries,
                                        public.newsletter_subscribers,
                                        public.site_settings,
                                        public.private_settings,
                                        public.audit_logs
  to authenticated;

grant usage, select on sequence public.hinc_order_number_seq to authenticated;
grant execute on function public.is_admin(), public.is_owner() to anon, authenticated;
