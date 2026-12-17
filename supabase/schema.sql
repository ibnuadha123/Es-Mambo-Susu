-- =====================================================================
-- Es Mambo Susu: skema database Supabase
-- Jalankan SEKALI di Supabase SQL Editor pada project yang masih kosong.
-- Sumber: kebutuhan web (bab 18), dengan penyesuaian untuk Supabase Auth:
--   * tabel pengguna diganti profiles (id = auth.users.id)
--   * RLS di semua tabel, RPC checkout, view laporan security_invoker
-- Membuat admin: update public.profiles set peran = 'admin' where id = '<uuid>';
-- =====================================================================

-- ---------- TABEL ----------------------------------------------------

create table public.profiles (
  id     uuid primary key references auth.users(id) on delete cascade,
  nama   varchar(100) not null default '',
  no_hp  varchar(20),
  peran  varchar(10) not null default 'pelanggan'
         check (peran in ('pelanggan','admin'))
);

create table public.produk (
  id_produk serial primary key,
  nama      varchar(100) not null unique,
  jenis     varchar(10) not null check (jenis in ('snack','minuman','es')),
  harga     integer not null check (harga > 0),
  stok      integer not null default 0 check (stok >= 0),
  foto      varchar(255),
  aktif     boolean not null default true
);

create table public.pesanan (
  id_pesanan  serial primary key,
  id_pengguna uuid references public.profiles(id),
  jenis       varchar(10) not null check (jenis in ('online','langsung')),
  tanggal     timestamptz not null default now(),
  status      varchar(15) not null default 'menunggu'
              check (status in ('menunggu','diproses','siap_diambil','selesai','dibatalkan')),
  check (jenis = 'langsung' or id_pengguna is not null)
);

create table public.detail_pesanan (
  id_pesanan   integer not null references public.pesanan(id_pesanan) on delete cascade,
  id_produk    integer not null references public.produk(id_produk),
  jumlah       integer not null check (jumlah > 0),
  harga_satuan integer not null check (harga_satuan > 0),
  primary key (id_pesanan, id_produk)
);

create table public.pembayaran (
  id_pembayaran serial primary key,
  id_pesanan    integer not null unique references public.pesanan(id_pesanan) on delete cascade,
  metode        varchar(5) not null check (metode in ('tunai','qris')),
  jumlah        integer not null check (jumlah > 0),
  status        varchar(12) not null default 'belum_bayar'
                check (status in ('belum_bayar','lunas')),
  waktu_bayar   timestamptz,
  check (status = 'belum_bayar' or waktu_bayar is not null)
);

create table public.testimoni (
  id_testimoni serial primary key,
  id_pengguna  uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  ulasan       text not null check (length(trim(ulasan)) > 0),
  tanggal      date not null default (now() at time zone 'Asia/Jakarta')::date
);

-- Fitur ditunda, tabel tetap dibuat
create table public.pemasok (
  id_pemasok serial primary key,
  nama       varchar(100) not null,
  no_hp      varchar(20),
  alamat     text
);

create table public.pembelian (
  id_pembelian serial primary key,
  id_pemasok   integer not null references public.pemasok(id_pemasok),
  tanggal      date not null default current_date
);

create table public.detail_pembelian (
  id_pembelian integer not null references public.pembelian(id_pembelian) on delete cascade,
  id_produk    integer not null references public.produk(id_produk),
  jumlah       integer not null check (jumlah > 0),
  harga_beli   integer not null check (harga_beli > 0),
  primary key (id_pembelian, id_produk)
);

create table public.produksi (
  id_produksi serial primary key,
  id_produk   integer not null references public.produk(id_produk),
  tanggal     date not null default current_date,
  jumlah      integer not null check (jumlah > 0),
  biaya       integer not null check (biaya >= 0)
);

-- ---------- PROFIL & PERAN ------------------------------------------

-- Signup -> buat profile. Peran SELALU default 'pelanggan' (tidak dari metadata).
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, nama, no_hp)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nama', ''),
    new.raw_user_meta_data ->> 'no_hp'
  );
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and peran = 'admin'
  );
$$;

-- User hanya boleh mengubah nama dan no_hp (peran diubah lewat SQL Editor)
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (nama, no_hp) on public.profiles to authenticated;

-- ---------- TRIGGER STOK & PESANAN (dari kebutuhan) ------------------

-- Stok bertambah dari pembelian dan produksi
create function public.stok_masuk() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op <> 'INSERT' then
    update public.produk set stok = stok - old.jumlah where id_produk = old.id_produk;
  end if;
  if tg_op <> 'DELETE' then
    update public.produk set stok = stok + new.jumlah where id_produk = new.id_produk;
  end if;
  return null;
end $$;

create trigger trg_stok_pembelian
  after insert or update or delete on public.detail_pembelian
  for each row execute function public.stok_masuk();
create trigger trg_stok_produksi
  after insert or update or delete on public.produksi
  for each row execute function public.stok_masuk();

-- Stok berkurang saat pesanan selesai
create function public.cek_pesanan() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if new.status = 'selesai' then
      raise exception 'Isi detail dulu sebelum pesanan diselesaikan';
    end if;
    return new;
  end if;
  if old.status = 'selesai' then
    raise exception 'Pesanan selesai tidak boleh diubah atau dihapus';
  end if;
  if tg_op = 'DELETE' then
    return old;
  end if;
  if new.status = 'selesai' then
    if not exists (select 1 from public.detail_pesanan where id_pesanan = new.id_pesanan) then
      raise exception 'Pesanan belum memiliki produk';
    end if;
    update public.produk p set stok = p.stok - d.jumlah
    from public.detail_pesanan d
    where d.id_pesanan = new.id_pesanan and d.id_produk = p.id_produk;
  end if;
  return new;
end $$;

create trigger trg_pesanan
  before insert or update or delete on public.pesanan
  for each row execute function public.cek_pesanan();

-- Detail pesanan yang sudah selesai dikunci
create function public.kunci_detail() returns trigger
language plpgsql set search_path = '' as $$
begin
  if exists (
    select 1 from public.pesanan
    where status = 'selesai' and id_pesanan in (
      case when tg_op <> 'INSERT' then old.id_pesanan end,
      case when tg_op <> 'DELETE' then new.id_pesanan end)
  ) then
    raise exception 'Detail pesanan selesai tidak boleh diubah';
  end if;
  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end $$;

create trigger trg_detail
  before insert or update or delete on public.detail_pesanan
  for each row execute function public.kunci_detail();

-- Tambahan: waktu_bayar terisi otomatis saat status jadi 'lunas'
create function public.isi_waktu_bayar() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.status = 'lunas' and new.waktu_bayar is null then
    new.waktu_bayar := now();
  elsif new.status = 'belum_bayar' then
    new.waktu_bayar := null;
  end if;
  return new;
end $$;

create trigger trg_waktu_bayar
  before insert or update on public.pembayaran
  for each row execute function public.isi_waktu_bayar();

-- ---------- RLS -----------------------------------------------------

alter table public.profiles         enable row level security;
alter table public.produk           enable row level security;
alter table public.pesanan          enable row level security;
alter table public.detail_pesanan   enable row level security;
alter table public.pembayaran       enable row level security;
alter table public.testimoni        enable row level security;
alter table public.pemasok          enable row level security;
alter table public.pembelian        enable row level security;
alter table public.detail_pembelian enable row level security;
alter table public.produksi         enable row level security;

-- profiles
create policy "profil: baca sendiri atau admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "profil: ubah sendiri" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- produk
create policy "produk: publik baca yang aktif" on public.produk
  for select using (aktif or public.is_admin());
create policy "produk: admin penuh" on public.produk
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
-- Pelanggan tetap melihat nama produk nonaktif yang pernah dipesannya (riwayat)
create policy "produk: baca yang pernah dipesan sendiri" on public.produk
  for select to authenticated using (exists (
    select 1
    from public.detail_pesanan d
    join public.pesanan p on p.id_pesanan = d.id_pesanan
    where d.id_produk = produk.id_produk
      and p.id_pengguna = auth.uid()
  ));

-- pesanan
create policy "pesanan: baca milik sendiri" on public.pesanan
  for select to authenticated using (id_pengguna = auth.uid());
create policy "pesanan: admin penuh" on public.pesanan
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- detail_pesanan
create policy "detail: baca milik sendiri" on public.detail_pesanan
  for select to authenticated using (exists (
    select 1 from public.pesanan p
    where p.id_pesanan = detail_pesanan.id_pesanan and p.id_pengguna = auth.uid()));
create policy "detail: admin penuh" on public.detail_pesanan
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- pembayaran
create policy "pembayaran: baca milik sendiri" on public.pembayaran
  for select to authenticated using (exists (
    select 1 from public.pesanan p
    where p.id_pesanan = pembayaran.id_pesanan and p.id_pengguna = auth.uid()));
create policy "pembayaran: admin penuh" on public.pembayaran
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- testimoni (publik membaca lewat view v_testimoni)
create policy "testimoni: baca milik sendiri" on public.testimoni
  for select to authenticated using (id_pengguna = auth.uid());
create policy "testimoni: tambah atas nama sendiri" on public.testimoni
  for insert to authenticated with check (id_pengguna = auth.uid());
create policy "testimoni: admin penuh" on public.testimoni
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- tabel fitur ditunda: admin saja
create policy "pemasok: admin penuh" on public.pemasok
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "pembelian: admin penuh" on public.pembelian
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "detail_pembelian: admin penuh" on public.detail_pembelian
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "produksi: admin penuh" on public.produksi
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------- STORAGE FOTO PRODUK ------------------------------------
-- Bucket publik: siapa saja bisa melihat foto lewat URL publik,
-- hanya admin yang boleh upload, ganti, atau hapus. Maks 2 MB, gambar saja.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('produk-foto', 'produk-foto', true, 2097152, array['image/*'])
on conflict (id) do nothing;

create policy "produk-foto: admin upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'produk-foto' and public.is_admin());
create policy "produk-foto: admin ubah" on storage.objects
  for update to authenticated
  using (bucket_id = 'produk-foto' and public.is_admin())
  with check (bucket_id = 'produk-foto' and public.is_admin());
create policy "produk-foto: admin hapus" on storage.objects
  for delete to authenticated
  using (bucket_id = 'produk-foto' and public.is_admin());

-- ---------- RPC CHECKOUT -------------------------------------------
-- Pemakaian: supabase.rpc('checkout', {
--   items: [{ id_produk: 1, jumlah: 2 }, ...], metode: 'tunai' | 'qris' })
-- Hasil: id_pesanan baru. Harga diambil dari tabel produk, bukan dari frontend.

create function public.checkout(items jsonb, metode text) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  v_uid   uuid := auth.uid();
  v_id    integer;
  v_total integer := 0;
  r       record;
  p       record;
begin
  if v_uid is null then
    raise exception 'Silakan login dulu';
  end if;
  if metode is null or metode not in ('tunai','qris') then
    raise exception 'Metode pembayaran tidak valid';
  end if;
  if items is null or jsonb_typeof(items) <> 'array' or jsonb_array_length(items) = 0 then
    raise exception 'Keranjang kosong';
  end if;
  if exists (
    select 1 from jsonb_array_elements(items) e
    where (e ->> 'id_produk') is null
       or coalesce((e ->> 'jumlah')::integer, 0) <= 0
  ) then
    raise exception 'Jumlah produk harus lebih dari 0';
  end if;

  insert into public.pesanan (id_pengguna, jenis)
  values (v_uid, 'online')
  returning id_pesanan into v_id;

  for r in
    select (e ->> 'id_produk')::integer as id_produk,
           sum((e ->> 'jumlah')::integer)::integer as jumlah
    from jsonb_array_elements(items) e
    group by 1
  loop
    select id_produk, nama, harga, stok, aktif into p
    from public.produk where id_produk = r.id_produk
    for update;

    if not found then
      raise exception 'Produk % tidak ditemukan', r.id_produk;
    end if;
    if not p.aktif then
      raise exception 'Produk % sedang tidak dijual', p.nama;
    end if;
    if p.stok < r.jumlah then
      raise exception 'Stok % tidak cukup (sisa %)', p.nama, p.stok;
    end if;

    insert into public.detail_pesanan (id_pesanan, id_produk, jumlah, harga_satuan)
    values (v_id, p.id_produk, r.jumlah, p.harga);
    v_total := v_total + r.jumlah * p.harga;
  end loop;

  insert into public.pembayaran (id_pesanan, metode, jumlah, status)
  values (v_id, metode, v_total, 'belum_bayar');

  return v_id;
end $$;

revoke execute on function public.checkout(jsonb, text) from public, anon;
grant execute on function public.checkout(jsonb, text) to authenticated;

-- ---------- VIEW ----------------------------------------------------

create view public.v_total_pesanan with (security_invoker = true) as
select id_pesanan, sum(jumlah * harga_satuan)::integer as total
from public.detail_pesanan
group by id_pesanan;

create view public.v_laporan_penjualan with (security_invoker = true) as
select (b.waktu_bayar at time zone 'Asia/Jakarta')::date as tanggal,
       b.metode,
       count(*)::integer as transaksi,
       sum(b.jumlah)::integer as pendapatan
from public.pembayaran b
join public.pesanan p using (id_pesanan)
where b.status = 'lunas' and p.status <> 'dibatalkan'
group by 1, 2;

revoke all on public.v_total_pesanan, public.v_laporan_penjualan from anon;
grant select on public.v_total_pesanan, public.v_laporan_penjualan to authenticated;

-- Testimoni publik: hanya nama, ulasan, tanggal (sengaja tanpa security_invoker
-- agar pengunjung bisa membaca tanpa melihat id/no_hp pengguna).
create view public.v_testimoni as
select pr.nama, t.ulasan, t.tanggal
from public.testimoni t
join public.profiles pr on pr.id = t.id_pengguna
order by t.tanggal desc, t.id_testimoni desc;

revoke all on public.v_testimoni from anon, authenticated;
grant select on public.v_testimoni to anon, authenticated;

-- ---------- DATA AWAL (boleh dihapus) -------------------------------

insert into public.produk (nama, jenis, harga, stok, foto, aktif) values
  ('Es Mambo Coklat',       'es',      2000, 50, 'https://placehold.co/400x300?text=Es%20Coklat', true),
  ('Es Mambo Stroberi',     'es',      2000, 40, 'https://placehold.co/400x300?text=Es%20Stroberi', true),
  ('Es Mambo Kacang Hijau', 'es',      2500, 30, 'https://placehold.co/400x300?text=Es%20Kacang%20Hijau', true),
  ('Susu Kedelai Botol',    'minuman', 5000, 20, 'https://placehold.co/400x300?text=Susu%20Kedelai', true),
  ('Keripik Singkong',      'snack',   7000, 15, 'https://placehold.co/400x300?text=Keripik', true);
