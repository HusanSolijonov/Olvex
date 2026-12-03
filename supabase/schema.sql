-- OLVEX schema. Supabase > SQL Editor ichida bir marta ishga tushiring.
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  username text unique not null check (char_length(username) between 3 and 30),
  first_name text, last_name text, bio text, location text, avatar_url text,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz default now()
);
-- telefon raqami ochiq profilda emas, faqat o'ziga va adminga ko'rinadi
create table private_info (id uuid primary key references profiles(id) on delete cascade, phone text);
create table categories (id serial primary key, slug text unique not null, name text not null);
create table products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references profiles(id) on delete cascade,
  category_id int not null references categories(id),
  title text not null check (char_length(title) between 3 and 120),
  description text,
  price numeric(14,2) not null check (price >= 0),
  condition text not null check (condition in ('new','used')),
  images text[] not null default '{}',
  contact_phone text,
  is_active boolean not null default true,
  created_at timestamptz default now()
);
create index on products (category_id); create index on products (seller_id); create index on products (created_at desc);
create table favorites (user_id uuid references profiles(id) on delete cascade, product_id uuid references products(id) on delete cascade, primary key (user_id, product_id));
create table cart_items (user_id uuid references profiles(id) on delete cascade, product_id uuid references products(id) on delete cascade, quantity int not null default 1 check (quantity > 0), primary key (user_id, product_id));

create function is_admin() returns boolean language sql security definer set search_path = public as
$$ select exists(select 1 from profiles where id = auth.uid() and role = 'admin') $$;

create function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, username) values (new.id, coalesce(new.raw_user_meta_data->>'username', 'user' || substr(new.id::text, 1, 8)));
  insert into private_info (id) values (new.id);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

create function protect_role() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.role <> old.role and not is_admin() then raise exception 'role ni o''zgartirish mumkin emas'; end if;
  return new;
end $$;
create trigger protect_role_trg before update on profiles for each row execute function protect_role();

alter table profiles enable row level security;
alter table private_info enable row level security;
alter table categories enable row level security;
alter table products enable row level security;
alter table favorites enable row level security;
alter table cart_items enable row level security;

create policy "profiles read" on profiles for select using (true);
create policy "profiles update" on profiles for update using (auth.uid() = id or is_admin());
create policy "private own" on private_info for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "private admin read" on private_info for select using (is_admin());
create policy "categories read" on categories for select using (true);
create policy "categories admin" on categories for all using (is_admin()) with check (is_admin());
create policy "products read" on products for select using (is_active or seller_id = auth.uid() or is_admin());
create policy "products insert" on products for insert with check (auth.uid() = seller_id);
create policy "products update" on products for update using (auth.uid() = seller_id or is_admin());
create policy "products delete" on products for delete using (auth.uid() = seller_id or is_admin());
create policy "favorites own" on favorites for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "cart own" on cart_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

insert into categories (slug, name) values
('elektronika','Elektronika'),('telefonlar','Telefonlar'),('kompyuterlar','Kompyuterlar'),('noutbuklar','Noutbuklar'),
('kiyimlar','Kiyimlar'),('oyoq-kiyimlar','Oyoq kiyimlar'),('uy-jihozlari','Uy jihozlari'),('maishiy-texnika','Maishiy texnika'),
('sport','Sport'),('avtomobil','Avtomobil'),('aksessuarlar','Aksessuarlar'),('boshqa','Boshqa mahsulotlar');

-- Storage
insert into storage.buckets (id, name, public) values ('product-images','product-images',true),('avatars','avatars',true) on conflict do nothing;
create policy "img read" on storage.objects for select using (bucket_id in ('product-images','avatars'));
create policy "img insert own" on storage.objects for insert to authenticated with check (bucket_id in ('product-images','avatars') and (storage.foldername(name))[1] = auth.uid()::text);
create policy "img delete own" on storage.objects for delete to authenticated using (bucket_id in ('product-images','avatars') and (storage.foldername(name))[1] = auth.uid()::text);

-- Admin tayinlash (ro'yxatdan o'tgach, o'z username ingizni yozing):
-- update profiles set role = 'admin' where username = 'SIZNING_USERNAME';
